// js/items/html.js — <rw-bida-item-html>: the html item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Complex options arrive via the inherited payload channels: the dashboard core
// (js/script.js, drawHTML adapter) bridges the itemData shape via setData() —
// an array of slide objects. Every HTML-bearing field is sanitized through
// the engine's escape/sanitize gate (escapeOrSanitizeHTML) and the Unleash-RTE
// image placeholders are resolved there (the apex.server.pluginUrl host call
// stays in the engine) BEFORE the HTML reaches the element, so the element
// renders the given HTML as-is and stays host-agnostic.
//
//   <rw-bida-item-html item-height="300"></rw-bida-item-html>
//   // el.setData([{html:"<h2>Slide</h2>", duration:20}]);
//
// Option transport (see .agents/rules/complex-attributes.md):
//   setData(slides) — array of slide objects {html, duration?}
//   attributes (kebab-case, scalars only): item-height,
//   oversize, no-data-message
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js
//
// Render rule (mirrors the legacy drawHTML): more than one slide renders the
// autoplay slideshow with prev/next controls, exactly one slide renders without
// controls, and zero slides shows the no-data message (text from the
// no-data-message attribute).

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-html")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-html requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // getIcon$, noDataMessage, ... (js/base.js)
    const utils = window.RoWe.bida.utils;

    class RwBidaItemHtml extends BidaItemBase {
        static get observedAttributes() {
            return [...super.observedAttributes, "item-height", "oversize", "no-data-message"];
        }

        constructor() {
            super();
            // slideshow state — reset by _teardown() on disconnect, so a re-connect
            // rebuilds from the attributes like a fresh legacy draw did
            this._slides = [];
            this._slideIdx = 0;
            this._slideDirection = 1;
            this._slideTimeout = null;
            this._contentDiv$ = null;
            // autoplay pause/resume — the legacy bound these on every slide render
            // (handlers accumulated on the item wrapper); here they are bound ONCE
            // on the element and survive the inner wipe+rebuild of every render
            $(this)
                .on("mouseenter focusin", () => {
                    this._pauseAutoplay();
                })
                .on("mouseleave focusout", () => {
                    this._resumeAutoplay();
                });
        }

        // -------------------------------------------------------------------
        // lifecycle hooks (base class calls these from connected/disconnectedCallback)
        // -------------------------------------------------------------------
        _teardown() {
            // the base disconnectedCallback already cleared every registry timer —
            // reset the slideshow state so a re-connect starts fresh
            this._slides = [];
            this._slideIdx = 0;
            this._slideDirection = 1;
            this._slideTimeout = null;
            this._contentDiv$ = null;
        }

        // The legacy drawHTML had no resize handling at all — a window resize
        // must NOT restart the slideshow, so the base's resize-driven re-render
        // is skipped here. Attribute changes still render as usual.
        _onResize() {}

        // -------------------------------------------------------------------
        // render — the attributes (scalars) and the payload channel (setData)
        // are the single state: every render rebuilds the inner DOM from scratch
        // (the base class coalesces batches into ONE render), so removed slides
        // can never leave stale nodes behind. The internal markup mirrors the
        // legacy drawHTML structure 1:1 so the existing css/items/html.css keeps
        // working unchanged.
        // -------------------------------------------------------------------
        _renderBody() {
            const oversize = this._attrBool("oversize", false),
                contentHeight = this._contentHeight;
            // the slide objects arrive via setData() — shape-guard defensively: a
            // malformed payload must not break the whole dashboard
            const slides = this._dataAsArray();
            // a render replaces the previous content — stop the pending autoplay
            // and start from the first slide (mirrors the legacy fresh drawHTML call)
            this._pauseAutoplay();
            this._slideIdx = 0;
            this._slides = slides;
            // wipe the previous render — a full rebuild keeps the element in sync
            // with its attributes without any diffing logic; the CONTENT CONTAINER's
            // children only — the base class owns the container and the frame nodes
            // around it
            this._wipeContent();
            const htmlDiv$ = this.getRootDiv$("bida-item-html");
            this._contentDiv$ = htmlDiv$;
            if (slides.length > 1) {
                this._drawSlideshowControls();
                this._showSlide(this._slideIdx);
            } else if (slides.length === 1) {
                // single slide — no controls; empty content falls back to the message
                // (isDefinedAndNotNull already covers undefined/null/"")
                if (utils.isDefinedAndNotNull(slides[0].html)) {
                    this._renderContent(slides[0].html);
                } else {
                    utils.noDataMessage.show(htmlDiv$, this._attrStr("no-data-message"));
                }
            } else {
                // no slides at all
                utils.noDataMessage.show(htmlDiv$, this._attrStr("no-data-message"));
            }
            // fixed height + overflow styling unless the item is oversize
            if (oversize !== true && contentHeight !== null) {
                htmlDiv$.css("height", contentHeight);
                this._overflowStyling(htmlDiv$);
            }
        }

        // -------------------------------------------------------------------
        // content pipeline — the HTML arrives sanitized (engine gate) and is
        // inserted as-is; the layout normalizers below keep sub elements from
        // breaking out of the item box (legacy renderHTML behavior, minus the
        // gate which lives in the engine)
        // -------------------------------------------------------------------
        _renderContent(pContent) {
            this._contentDiv$.html(pContent);
            // force sub elements not to break out of the region
            this._contentDiv$
                .find("*")
                .css("max-width", "100%")
                .css("overflow-wrap", "break-word")
                .css("word-wrap", "break-word")
                .css("-ms-hyphens", "auto")
                .css("-moz-hyphens", "auto")
                .css("-webkit-hyphens", "auto")
                .css("hyphens", "auto")
                .css("white-space", "normal");
            this._contentDiv$.find("img").css("object-fit", "contain").css("object-position", "50% 0%");
            // images without an alt attribute are treated as decorative (empty alt)
            // so screen readers skip them instead of reading the file name
            this._contentDiv$
                .find("img")
                .each(function () {
                    if (!$(this).attr("alt")) {
                        $(this).attr("alt", "");
                    }
                });
        }

        // -------------------------------------------------------------------
        // slideshow — mirrors the legacy drawHTML slideshow: the current slide's
        // duration drives the autoplay chain, hover/focus pauses it, leaving
        // resumes, and every transition slides the content in from the direction
        // of travel. All timers go through the base registry (_setTimeout), so
        // they die with the element on disconnect.
        // -------------------------------------------------------------------
        _showSlide(pIdx) {
            // wrap the index into the slides range (legacy prepareHTMLRender)
            if (pIdx > this._slides.length - 1) {
                pIdx = 0;
            } else if (pIdx < 0) {
                pIdx = this._slides.length - 1;
            }
            this._slideIdx = pIdx;
            const cur = this._slides[pIdx];
            if (cur) {
                // sanitized in the adapter (escapeOrSanitizeHTML gate) — render as-is
                this._renderContent(cur.html);
                // make it auto play when duration is set
                const dur = cur.duration;
                if (dur && dur > 0) {
                    this._scheduleNextSlide();
                }
            }
        }

        _goNext() {
            this._pauseAutoplay();
            this._slideDirection = 1;
            this._slideIdx += 1;
            this._showSlide(this._slideIdx);
            this._animateSlide();
        }

        _goPrev() {
            this._pauseAutoplay();
            this._slideDirection = -1;
            this._slideIdx -= 1;
            this._showSlide(this._slideIdx);
            this._animateSlide();
        }

        _pauseAutoplay() {
            if (this._slideTimeout !== null) {
                this._clearTimeout(this._slideTimeout);
                this._slideTimeout = null;
            }
        }

        // keyboard users focus a control instead of hovering — focusout resumes
        // the chain just like mouseleave does (legacy bound both)
        _resumeAutoplay() {
            const cur = this._slides[this._slideIdx],
                dur = cur && cur.duration;
            if (dur && dur > 0 && this._slideTimeout === null) {
                this._scheduleNextSlide();
            }
        }

        _scheduleNextSlide() {
            this._pauseAutoplay();
            const cur = this._slides[this._slideIdx],
                dur = cur && cur.duration;
            if (dur && dur > 0) {
                this._slideTimeout = this._setTimeout(() => {
                    this._slideTimeout = null;
                    this._slideIdx += 1;
                    this._slideDirection = 1;
                    this._showSlide(this._slideIdx);
                    this._animateSlide();
                }, dur * 1000);
            }
        }

        // slide the (already rendered) content in from the direction of travel
        // — overflow:hidden on the html div prevents a horizontal scrollbar while
        // it animates; the finish handler is guarded so it only runs once
        _animateSlide() {
            const dir = this._slideDirection,
                slideClass = dir >= 0 ? "bida-item-html-slide-next" : "bida-item-html-slide-prev",
                col$ = $(this).closest(".bida-container-item");
            let done = false,
                // safety-net timeout id — cleared in finish() so a fired
                // animationend does not leave a dead timer in the registry
                safetyTimerId = null;
            const finish = () => {
                if (done) {
                    return;
                }
                done = true;
                if (safetyTimerId !== null) {
                    this._clearTimeout(safetyTimerId);
                    safetyTimerId = null;
                }
                this._contentDiv$.removeClass("bida-item-html-slide-next bida-item-html-slide-prev");
                col$.css("overflow", "");
            };
            col$.css("overflow", "hidden");
            this._contentDiv$.addClass(slideClass);
            this._contentDiv$.one("animationend", finish);
            // safety net in case the animationend event never fires
            safetyTimerId = this._setTimeout(finish, 600);
        }

        // add control buttons for the slide — a div with only a click handler is
        // invisible to keyboard users, so expose it as a button (role, tabindex,
        // Enter/Space) with an accessible name (legacy structure 1:1)
        _drawSlideshowControls() {
            const leftControl$ = $("<div></div>")
                .addClass("bida-item-html-slide-lc")
                .attr("role", "button")
                .attr("tabindex", 0)
                .attr("aria-label", utils.getApexMessage("APEX.GV.PREV_PAGE"));
            leftControl$.on("click", () => {
                this._goPrev();
            });
            this._bindActivationKey(leftControl$, () => this._goPrev());
            // decorative icon — the name comes from the aria-label above (aria-hidden is set by getIcon$)
            leftControl$.append(utils.getIcon$("fa-chevron-left", "bida-item-html-slide-lc-s fa-lg"));
            $(this._contentContainer).append(leftControl$);
            const rightControl$ = $("<div></div>")
                .addClass("bida-item-html-slide-rc")
                .attr("role", "button")
                .attr("tabindex", 0)
                .attr("aria-label", utils.getApexMessage("APEX.GV.NEXT_PAGE"));
            rightControl$.on("click", () => {
                this._goNext();
            });
            this._bindActivationKey(rightControl$, () => this._goNext());
            // decorative icon — the name comes from the aria-label above (aria-hidden is set by getIcon$)
            rightControl$.append(utils.getIcon$("fa-chevron-right", "bida-item-html-slide-rc-s fa-lg"));
            $(this._contentContainer).append(rightControl$);
        }

    }

    customElements.define("rw-bida-item-html", RwBidaItemHtml);
})();