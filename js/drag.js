// js/drag.js — native Pointer-Events drag engine for the dashboard grid
// (26.12.15): replaces the SortableJS drag ("interne Lib", merge-safe under
// the foundation namespace — see js/base.js).
//
// WHY native: SortableJS decides every swap from the element under the
// pointer — on a grid with variable row spans each DOM move repacks the
// grid non-locally, the element under the pointer flips, SortableJS swaps
// back: a chase/oscillation loop ("items bounce back and forth") that shows
// up in EVERY browser. This engine breaks that feedback loop by design:
//
// 1. Commits are evaluated ONLY inside pointermove handlers and gated by a
//    minimum pointer movement (commitDistance) — a resting pointer produces
//    no commits, even when layout churn synthesizes move events under it.
// 2. A commit fires only when the pointer penetrated the target's inner zone
//    (penetration hysteresis — the "swap past ~30 %" rule): edge hovering
//    cannot flip-flop the order.
// 3. The dragged item follows the pointer via transform (compositor-only —
//    the dragged element causes NO reflow while it moves); neighbour shifts
//    come from the grid's native auto-placement of the preview order, which
//    is a deterministic function of the DOM order (layout = f(order), never
//    f(chased geometry)).
//
// Pointer Events cover mouse + touch + pen with one code path;
// setPointerCapture keeps the gesture alive outside the element, and
// pointercancel (e.g. the browser hijacks the touch for scrolling) reverts
// the order gracefully. Vanilla DOM on purpose — the engine is a standalone
// lib (no jQuery dependency), loaded between js/base.js and the items.
//
// KEYBOARD REORDERING (26.12.23, a11y): arrow keys move the focused col —
// LTR: ArrowRight = forward / ArrowLeft = backward; an RTL container swaps
// the two (the grid flows right-to-left, so "forward" is leftward there).
// Only the col itself reacts (it is the tabindex=0 element while sorting is
// enabled) — focusable children (map circles, overflow scrollers, the note
// editor) keep their own arrow semantics. Every move fires the same
// onUpdate/sortorder contract as a pointer drop.
(function (root) {
    "use strict";
    // foundation namespace: window.RoWe is the ONLY window global (base.js
    // contract); the dashboard sub-namespace RoWe.bida is merge-safe
    root.RoWe = root.RoWe || {};
    root.RoWe.bida = root.RoWe.bida || {};
    // double-load guard — the first definition wins (same contract as base.js)
    if (root.RoWe.bida.drag) {
        return;
    }
    const DEFAULTS = {
        // selector for the draggable children, scoped to the container
        draggable: ".bida-container-item",
        // class toggled on the CONTAINER while a drag is in flight (used for
        // the pointer-inert rule in css/grid.css — NO grid-auto-flow override:
        // the flow stays dense throughout, see the grid.css comment)
        draggingClass: "bida-container--dragging",
        // class toggled on the dragged item (the ghost look — css/grid.css)
        ghostClass: "bida-container-item--dragging",
        // class toggled on the CONTAINER while drag is ENABLED (persistent —
        // not just during a gesture): drives the conditional touch-action rule
        // in css/grid.css — enabled -> pan-y (vertical swipes over items scroll
        // the page on phones), disabled -> auto (the browser claims every touch
        // gesture: page scroll, horizontal pan inside item scrollers, pinch
        // zoom). Maintained by the factory init + enable/disable/destroy below.
        enabledClass: "bida-container--drag-enabled",
        // px of pointer movement before a drag starts (tells a click from
        // a drag — a pure click never lifts the item)
        startThreshold: 6,
        // hitSizeMode — WHICH geometry findCandidate hit-tests against:
        //   "center" (default): nearest-center — the candidate is the item
        //     whose CENTER is closest to the pointer (the grid splits into
        //     Voronoi-style cells around the centers; the boundary between two
        //     items is the midpoint line between them). Size-independent by
        //     construction: center distance does not depend on the item's own
        //     size, so every item feels identical; every point maps to exactly
        //     one item (no dead zones — margins and gaps belong to the nearest
        //     center, which makes small items forgiving). The flip boundary is
        //     the midpoint line; the commitDistance gate (real pointer
        //     movement) is what protects the chase loop here.
        //   "zone": the classic penetration hysteresis — the pointer must sit
        //     inside the candidate's rect shrunk by penetration per side; the
        //     zone scales with the target's own size (small items need precise
        //     landings), edge hovering cannot flip-flop.
        // penetration only applies in "zone" mode; "center" ignores it.
        hitSizeMode: "center",
        // penetration — WHICH item a commit may target (the hysteresis zone).
        // findCandidate shrinks every candidate's rect by penetration * width
        // (x axis) / penetration * height (y axis) per side; the pointer must
        // sit inside that inner zone (the middle 1 - 2*penetration of each
        // axis) for the item to be a commit candidate. Clamped to [0, 0.49]
        // (>= 0.5 would invert the zone). Only applies when hitSizeMode is
        // "zone" — "center" ignores this value.
        //   smaller (-> 0): inner zone = the whole rect — the item becomes a
        //     candidate the moment the pointer crosses its outer edge; commits
        //     fire easily, item boundaries flip-flop sooner
        //   larger (-> 0.49): inner zone shrinks to a middle sliver — the
        //     pointer near an edge/corner never commits ("no space made":
        //     approaches from outside miss; 0.3 already showed that in tuning)
        // RELATIVE to the target's own size: small items get small inner zones
        // in px (the pointer has to land precisely on them), large items get
        // large ones. The oscillation protection does NOT come from this value
        // — it comes from the commitDistance gate (a resting pointer can never
        // oscillate, whatever this is).
        // good range: 0.15-0.25; < 0.1 flip-flops at item boundaries, > 0.3
        // gives the "no space made" miss (commits never fire from outside)
        penetration: 0.4,
        // shiftAnimationMs — FLIP animation length (ms) for the neighbour
        // shift a commit causes: the engine snapshots the items' rects before
        // the DOM move and plays an inverted transform after it, so the
        // freed/taken space glides instead of jumping. Transform-only
        // (compositor), and it reads geometry without feeding it back into
        // the commit gates — the oscillation protection is untouched. 0
        // disables; prefers-reduced-motion always disables.
        shiftAnimationMs: 1000,
        // commitDistance — WHEN a commit is evaluated (the debounce). Minimum
        // REAL pointer movement, max of |dx|/|dy| in px from the last commit
        // anchor, before findCandidate runs again.
        //   smaller: commits evaluated every few px — the preview order follows
        //     the pointer closely, more layout churn per gesture
        //   larger: coarser following — an item only swaps once the pointer has
        //     moved this many px past the last commit; very large values mean
        //     short drags never commit (the item snaps back to its origin on
        //     drop), and the drop slot is then the last commit that passed the
        //     gate, not the pointer's final position
        // This gate is what kills the chase/oscillation loop: a resting pointer
        // yields distance 0 — including for the synthetic move events the layout
        // churn synthesizes under it — so no commit can ever form a loop.
        // good range: 30-50; < 20 churns (a commit per micro-move), > 60 makes
        // short drags never commit (the item snaps back on drop)
        commitDistance: 250,
        // the two gates combine per pointermove: a commit needs BOTH passed —
        // movement >= commitDistance AND the pointer inside a candidate's inner
        // zone (penetration). Symptom map:
        // - "item never moves / snaps back to its origin" = a gate never passed
        //   (lower commitDistance and/or penetration)
        // - "small item lands in an early free slot (e.g. the top row) instead
        //   of where it was dropped" = NOT these parameters: css/grid.css runs
        //   grid-auto-flow: dense, which repacks the DOM order visually — a
        //   small item appended last in the DOM is pulled into the first hole
        //   that fits it (row-major scan starts at the top row). No parameter
        //   value changes that; it is the flow, see the grid.css comment.
        // symptom -> knob cheat sheet (the two gates are independent AND):
        // - item never moves / snaps back on slow or edge-first drags: lower
        //   commitDistance, or lower penetration
        // - order flip-flops while crossing boundaries: raise penetration
        // - preview lags the pointer / drop lands one slot off: lower commitDistance
        // - grid churns too much, feels busy: raise commitDistance
        // (startThreshold only separates click from drag — not part of this)
        // callbacks: onStart (drag lifted), onEnd (drop OR cancel),
        // onUpdate (drop with a changed order — the sortorder contract)
        onStart: null,
        onEnd: null,
        onUpdate: null
    };
    root.RoWe.bida.drag = (pContainer, pOptions) => {
        const options = Object.assign({}, DEFAULTS, pOptions || {});
        let enabled = true;
        // ---- gesture state (one gesture at a time per container) ----
        let pendingEl = null, // item awaiting the start threshold
            pendingPointerId = null,
            startPX = 0, // pointer position at pointerdown
            startPY = 0,
            dragEl = null, // the item in flight
            activePointerId = null,
            cumDX = 0, // cumulative layout shift of dragEl (commit reflows)
            cumDY = 0,
            lastCommitPX = 0, // pointer position at the last commit (debounce anchor)
            lastCommitPY = 0,
            startOrder = null, // draggable order at drag start (cancel revert)
            prevUserSelect = null;
        // ---- gesture listeners: bound per gesture on pointerdown, detached
        // on drop/cancel — no document listeners linger between gestures ----
        const detachGestureListeners = () => {
            document.removeEventListener("pointermove", onPointerMove);
            document.removeEventListener("pointerup", onPointerUp);
            document.removeEventListener("pointercancel", onPointerCancel);
        };
        // the target under the pointer: in "center" mode the item whose CENTER
        // is closest to the pointer (size-independent by construction — center
        // distance does not depend on the item's own size; ties resolve by DOM
        // order via the strict <); in "zone" mode the item whose rect contains
        // the pointer in its INNER zone (the rect shrunk by `penetration` of
        // each side per axis) — the penetration hysteresis. Items never overlap
        // in the grid, so at most one matches in zone mode.
        const findCandidate = (pX, pY) => {
            const items = pContainer.querySelectorAll(options.draggable);
            if (options.hitSizeMode === "center") {
                let best = null,
                    bestD = Infinity;
                for (const item of items) {
                    if (item === dragEl) {
                        continue;
                    }
                    const rect = item.getBoundingClientRect();
                    const dx = pX - (rect.left + rect.width / 2),
                        dy = pY - (rect.top + rect.height / 2);
                    const d = dx * dx + dy * dy;
                    // strict < keeps the earliest DOM item on ties
                    if (d < bestD) {
                        bestD = d;
                        best = item;
                    }
                }
                return best;
            }
            const pen = Math.min(Math.max(options.penetration, 0), 0.49);
            for (const item of items) {
                if (item === dragEl) {
                    continue;
                }
                const rect = item.getBoundingClientRect();
                const insetX = rect.width * pen,
                    insetY = rect.height * pen;
                if (pX >= rect.left + insetX && pX <= rect.right - insetX &&
                    pY >= rect.top + insetY && pY <= rect.bottom - insetY) {
                    return item;
                }
            }
            return null;
        };
        // FLIP helpers for the neighbour shift a commit causes: snapshot the
        // items' rects BEFORE the DOM move, play an inverted transform AFTER —
        // transform-only (compositor), reads geometry but never feeds it back
        // into the commit gates. The dragged item itself is never animated (it
        // follows the pointer via its own transform).
        const snapshotRects = () => {
            const map = new Map();
            for (const item of pContainer.querySelectorAll(options.draggable)) {
                map.set(item, item.getBoundingClientRect());
            }
            return map;
        };
        const playFlip = (pBefore) => {
            if (!pBefore || !options.shiftAnimationMs) {
                return;
            }
            if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                return;
            }
            for (const [item, before] of pBefore) {
                if (item === dragEl) {
                    continue;
                }
                const after = item.getBoundingClientRect();
                const dx = before.left - after.left,
                    dy = before.top - after.top;
                if (!dx && !dy) {
                    continue;
                }
                item.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
                    { duration: options.shiftAnimationMs, easing: "ease-out" });
            }
        };
        // move dragEl to the candidate's index among the container children:
        // dragEl takes the candidate's grid slot, the candidate (and whatever
        // sat between) shifts — the preview the user steers. offsetLeft/Top are
        // layout values (transform-independent); their diff feeds cumDX/DY so
        // the transform compensation keeps the grab point under the pointer
        // across the reflow.
        const commitTo = (pCandidate) => {
            if (!pCandidate || pCandidate === dragEl || !pContainer.contains(pCandidate)) {
                return;
            }
            const kids = Array.from(pContainer.children);
            const oldIdx = kids.indexOf(dragEl),
                newIdx = kids.indexOf(pCandidate);
            if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) {
                return;
            }
            const flip = snapshotRects();
            const beforeL = dragEl.offsetLeft,
                beforeT = dragEl.offsetTop;
            pContainer.removeChild(dragEl);
            // after the removal the child list shifted past the old index —
            // the element now sitting at newIdx (nothing, when the candidate
            // was the last child) is the insert reference
            const kidsAfter = Array.from(pContainer.children);
            pContainer.insertBefore(dragEl, kidsAfter[newIdx] || null);
            cumDX += dragEl.offsetLeft - beforeL;
            cumDY += dragEl.offsetTop - beforeT;
            playFlip(flip);
        };
        // lift the item into the flight: capture the pointer, mark the
        // container/item, freeze text selection, snapshot the order
        const beginDrag = (pEvt) => {
            dragEl = pendingEl;
            activePointerId = pendingPointerId;
            pendingEl = null;
            pendingPointerId = null;
            cumDX = 0;
            cumDY = 0;
            lastCommitPX = startPX;
            lastCommitPY = startPY;
            startOrder = Array.from(pContainer.querySelectorAll(options.draggable));
            prevUserSelect = document.body.style.userSelect;
            document.body.style.userSelect = "none";
            // capture keeps the gesture alive outside the window — capture the
            // CONTAINER, never the dragged item: every commit removes + reinserts
            // dragEl, and removing a pointer-capture target releases the capture
            // (a lost capture means a release outside the window never delivers
            // pointerup -> the gesture state would stick and block all later
            // drags). The container is never removed, so its capture survives
            // every commit. Synthetic pointers (tests) may not own a real
            // pointerId: guard
            try {
                pContainer.setPointerCapture(activePointerId);
            } catch {
                // capture unavailable for this pointer — the document-level
                // listeners still track the gesture
            }
            pContainer.classList.add(options.draggingClass);
            dragEl.classList.add(options.ghostClass);
            if (typeof options.onStart === "function") {
                options.onStart(pEvt);
            }
        };
        // shared drag-move path: gated commit evaluation FIRST, then the
        // transform-follow — order matters: the commit updates cumDX/DY, and
        // the transform must be computed from the UPDATED cumulative shift,
        // otherwise the ghost sits shifted by the last commit's slot jump
        // until the next pointermove (and stays shifted when the pointer
        // rests right after a commit)
        const handleDragMove = (pEvt) => {
            if (pEvt.cancelable) {
                pEvt.preventDefault(); // suppress selection / scroll while in flight
            }
            // commit gate: only REAL pointer movement counts (distance from
            // the last commit) — a resting pointer produces no commits, so
            // the chase loop cannot form even under layout churn. The anchor
            // moves with every commit: synthetic move events the layout
            // churn synthesizes under a resting pointer carry the anchor's
            // coordinates -> distance 0 -> gated
            const cdx = pEvt.clientX - lastCommitPX,
                cdy = pEvt.clientY - lastCommitPY;
            if (Math.max(Math.abs(cdx), Math.abs(cdy)) >= options.commitDistance) {
                const candidate = findCandidate(pEvt.clientX, pEvt.clientY);
                if (candidate) {
                    commitTo(candidate);
                    lastCommitPX = pEvt.clientX;
                    lastCommitPY = pEvt.clientY;
                }
            }
            // T = pointer delta since drag start minus the cumulative layout
            // shift the commits caused — pins the grab point under the pointer
            // (computed AFTER the gate, so it always reflects the current cumD)
            const tx = pEvt.clientX - startPX - cumDX,
                ty = pEvt.clientY - startPY - cumDY;
            dragEl.style.transform = `translate(${tx}px, ${ty}px)`;
        };
        const onPointerDown = (pEvt) => {
            if (!enabled) {
                return;
            }
            // self-heal a STUCK gesture: dragEl/pendingEl are still set although
            // the gesture should be over (e.g. the pointerup was missed —
            // released outside the window before beginDrag's capture kicked
            // in). Same pointerId => the stuck gesture of this pointer: clear
            // it and start fresh. A different pointerId is a second pointer
            // (touch) — keep the one-gesture-at-a-time rule.
            if (dragEl) {
                if (pEvt.pointerId === activePointerId) {
                    finishDrag(null, true);
                } else {
                    return;
                }
            }
            if (pendingEl) {
                if (pEvt.pointerId === pendingPointerId) {
                    pendingEl = null;
                    pendingPointerId = null;
                    detachGestureListeners();
                } else {
                    return;
                }
            }
            if (pEvt.pointerType === "mouse" && pEvt.button !== 0) {
                return; // primary button only
            }
            const item = pEvt.target && pEvt.target.closest ? pEvt.target.closest(options.draggable) : null;
            if (!item || !pContainer.contains(item)) {
                return;
            }
            pendingEl = item;
            pendingPointerId = pEvt.pointerId;
            startPX = pEvt.clientX;
            startPY = pEvt.clientY;
            document.addEventListener("pointermove", onPointerMove, { passive: false });
            document.addEventListener("pointerup", onPointerUp);
            document.addEventListener("pointercancel", onPointerCancel);
        };
        const onPointerMove = (pEvt) => {
            if (dragEl) {
                if (pEvt.pointerId !== activePointerId) {
                    return;
                }
                handleDragMove(pEvt);
                return;
            }
            if (!pendingEl || pEvt.pointerId !== pendingPointerId) {
                return;
            }
            const dx = pEvt.clientX - startPX,
                dy = pEvt.clientY - startPY;
            if (Math.max(Math.abs(dx), Math.abs(dy)) >= options.startThreshold) {
                beginDrag(pEvt);
                // apply the threshold-crossing move immediately (a fast jump
                // would otherwise leave the item unpinned until the next move)
                handleDragMove(pEvt);
            }
        };
        const onPointerUp = (pEvt) => {
            if (pEvt.pointerId !== activePointerId && pEvt.pointerId !== pendingPointerId) {
                return;
            }
            if (dragEl) {
                finishDrag(pEvt, false);
            } else {
                // a plain click never became a drag — just detach
                pendingEl = null;
                pendingPointerId = null;
                detachGestureListeners();
            }
        };
        const onPointerCancel = (pEvt) => {
            if (pEvt.pointerId !== activePointerId && pEvt.pointerId !== pendingPointerId) {
                return;
            }
            if (dragEl) {
                finishDrag(pEvt, true);
            } else {
                pendingEl = null;
                pendingPointerId = null;
                detachGestureListeners();
            }
        };
        // restore the drag-start order after a cancel (pointercancel — e.g.
        // the browser hijacked the touch for scrolling): the draggable block
        // goes back in front of the first non-draggable child (footer/status
        // message), in the start order
        const revertOrder = () => {
            if (!startOrder) {
                return;
            }
            const flip = snapshotRects();
            const anchor = Array.from(pContainer.children).find((el) => !el.matches(options.draggable)) || null;
            startOrder.forEach((el) => {
                if (el.isConnected) {
                    pContainer.insertBefore(el, anchor);
                }
            });
            playFlip(flip);
        };
        const hasOrderChanged = () => {
            if (!startOrder) {
                return false;
            }
            const current = Array.from(pContainer.querySelectorAll(options.draggable));
            if (current.length !== startOrder.length) {
                return true;
            }
            return current.some((el, i) => el !== startOrder[i]);
        };
        // the single teardown path (drop AND cancel): release the flight
        // state, fire the contracts — onUpdate only on a drop with a changed
        // order (SortableJS parity: its "update" event fires in _onDrop)
        const finishDrag = (pEvt, pCancelled) => {
            const el = dragEl;
            dragEl = null;
            activePointerId = null;
            detachGestureListeners();
            // the transform dies with the gesture — the grid's native
            // auto-placement takes over (the item snaps to its final slot)
            el.style.transform = "";
            el.classList.remove(options.ghostClass);
            pContainer.classList.remove(options.draggingClass);
            document.body.style.userSelect = prevUserSelect;
            prevUserSelect = null;
            if (pCancelled) {
                revertOrder();
            } else if (hasOrderChanged() && typeof options.onUpdate === "function") {
                options.onUpdate(pEvt);
            }
            if (typeof options.onEnd === "function") {
                options.onEnd(pEvt);
            }
        };
        // keyboard reordering (a11y, 26.12.23): arrow keys move the focused
        // col — LTR: ArrowRight = forward / ArrowLeft = backward; an RTL
        // container swaps the two (the grid flows right-to-left, so "forward"
        // is leftward there — same mapping the pointer drag gets for free from
        // the layout). Only the col itself reacts: it is the tabindex=0 element
        // while sorting is enabled, and focusable children (map circles,
        // overflow scrollers, the note editor) keep their own arrow semantics.
        // Every move fires the same onUpdate/sortorder contract as a pointer
        // drop; the FLIP animation is the engine's (reduced-motion aware)
        const onKeyDown = (pEvt) => {
            if (!enabled) {
                return;
            }
            const item = pEvt.target;
            if (!item || !item.matches || !item.matches(options.draggable)) {
                return;
            }
            const rtl = window.getComputedStyle(pContainer).direction === "rtl";
            const forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
            const backwardKey = rtl ? "ArrowRight" : "ArrowLeft";
            let offset;
            if (pEvt.key === forwardKey) {
                offset = 1;
            } else if (pEvt.key === backwardKey) {
                offset = -1;
            } else {
                return;
            }
            if (pEvt.cancelable) {
                pEvt.preventDefault();
            }
            const items = Array.from(pContainer.querySelectorAll(options.draggable));
            const idx = items.indexOf(item);
            const target = idx + offset;
            if (idx === -1 || target < 0 || target >= items.length) {
                return; // boundary — the key is consumed, nothing moves
            }
            const flip = snapshotRects();
            const hadFocus = document.activeElement === item;
            // insertBefore on a connected node MOVES it in place (no removeChild
            // step, so the grid's dense auto-placement repacks exactly like a
            // pointer commit does); the focus ring follows the moved col
            if (offset === 1) {
                pContainer.insertBefore(items[target], item);
            } else {
                pContainer.insertBefore(item, items[target]);
            }
            playFlip(flip);
            if (hadFocus) {
                item.focus();
            }
            if (typeof options.onUpdate === "function") {
                options.onUpdate(pEvt);
            }
        };
        const enable = () => {
            enabled = true;
            pContainer.classList.add(options.enabledClass);
        };
        const disable = () => {
            enabled = false;
            pContainer.classList.remove(options.enabledClass);
            if (dragEl) {
                // a drag is in flight — cancel it gracefully (revert)
                finishDrag(null, true);
            }
        };
        const destroy = () => {
            if (dragEl) {
                finishDrag(null, true);
            }
            enabled = false;
            pContainer.classList.remove(options.enabledClass);
            pContainer.removeEventListener("pointerdown", onPointerDown);
            pContainer.removeEventListener("keydown", onKeyDown);
            detachGestureListeners();
        };
        pContainer.addEventListener("pointerdown", onPointerDown);
        pContainer.addEventListener("keydown", onKeyDown);
        // keep the persistent enabled-state class in sync at init (the factory
        // starts enabled — the engine only instantiates while isSortable)
        if (enabled) {
            pContainer.classList.add(options.enabledClass);
        }
        return { enable, disable, destroy };
    };
})(window);