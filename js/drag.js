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
        // px of pointer movement before a drag starts (tells a click from
        // a drag — a pure click never lifts the item)
        startThreshold: 6,
        // fraction of the target's size the pointer must penetrate (per axis)
        // before a commit fires — the hysteresis against edge flip-flop;
        // clamped to [0, 0.49] (>= 0.5 would invert the inner zone). Tuned to
        // 0.22 (inner zone = middle 56 %): 0.3 made edge/corner approaches
        // miss — dragging an item "ganz link oben" from outside kept the
        // pointer in the outer penetration band, so no commit ever fired
        // ("no space made"); 0.15 placed well but let item boundaries
        // flip-flop. The oscillation protection comes from the commitDistance
        // gate (real pointer movement), not from this value.
        penetration: 0.22,
        // minimum px of pointer movement between two commits (the debounce —
        // gates commit evaluation so a resting pointer can never oscillate).
        // Tuned to 40: with large penetration inner zones, item boundaries
        // become flip-flop fields — dense backfill shuffles the neighbour
        // under the pointer on every commit, and a small gate lets the
        // commits alternate (A->B->A) while dragging along a boundary
        // ("zittern"). 40 keeps the chase loop dead: commits still need
        // REAL pointer movement, and a resting pointer can never oscillate.
        commitDistance: 40,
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
        // the target under the pointer: the item whose rect contains the
        // pointer in its INNER zone (the rect shrunk by `penetration` of each
        // side per axis) — the penetration hysteresis. Items never overlap
        // in the grid, so at most one matches.
        const findCandidate = (pX, pY) => {
            const pen = Math.min(Math.max(options.penetration, 0), 0.49);
            const items = pContainer.querySelectorAll(options.draggable);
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
            const anchor = Array.from(pContainer.children).find((el) => !el.matches(options.draggable)) || null;
            startOrder.forEach((el) => {
                if (el.isConnected) {
                    pContainer.insertBefore(el, anchor);
                }
            });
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
        const enable = () => {
            enabled = true;
        };
        const disable = () => {
            enabled = false;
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
            pContainer.removeEventListener("pointerdown", onPointerDown);
            detachGestureListeners();
        };
        pContainer.addEventListener("pointerdown", onPointerDown);
        return { enable, disable, destroy };
    };
})(window);