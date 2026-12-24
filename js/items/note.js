// js/items/note.js — <rw-bida-item-note>: the note (Pell rich text editor)
// item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Complex options arrive via the inherited payload channels: the dashboard core
// (js/script.js, drawNoteEditor adapter) extracts the legacy itemData shape
// ({text: ...} object or plain string), runs the content through the engine's
// escape/sanitize gate (escapeOrSanitizeHTML) BEFORE the HTML reaches the
// element, so the element renders the given HTML as-is and stays host-agnostic.
//
//   <rw-bida-item-note item-height="300"></rw-bida-item-note>
//   // el.setData("<div>note html</div>");
//   // el.setConfig({ itemID, itemSel, containerSel, ajaxID, items2Submit, errorMessage });
//
// Option transport (see .agents/rules/complex-attributes.md):
//   setData(content) — the note content HTML string (engine-gated)
//   setConfig(cfg) — save-action host config: {itemID, itemSel, containerSel,
//     ajaxID, items2Submit, errorMessage} (plain JSON-safe values; the save
//     action uploads via apex.server.chunk/plugin and triggers the
//     shortnotesaved dynamic action on cfg.containerSel — the same trigger
//     target the legacy engine draw used)
//   attributes (kebab-case, scalars only): item-height
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js
//
// Render rule (mirrors the legacy drawNoteEditor): every render wipes the
// inner DOM and rebuilds the Pell editor from the payload — a refresh always
// rebinds the editor to the current content (unsaved user input is dropped,
// exactly like the legacy per-draw rebuild). Host calls (apex.server.*,
// apex.message.*) resolve the APEX host through the bare apex global (demo
// harness: window.apex = bridge; inside APEX: the real apex global) — the
// foundation is browser/APEX-only by design.

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-note")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-note requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // getIcon$, loader, logInfo, logError, ... (js/base.js)
    const utils = window.RoWe.bida.utils;

    class RwBidaItemNote extends BidaItemBase {
        static get observedAttributes() {
            return [...super.observedAttributes, "item-height"];
        }

        constructor() {
            super();
            // resize hook — the current render's setHeight closure; the base
            // ResizeObserver calls _onResize once per size change
            this._setHeightFn = null;
        }

        // -------------------------------------------------------------------
        // lifecycle hooks (base class calls these from connected/disconnectedCallback)
        // -------------------------------------------------------------------
        _teardown() {
            // the base disconnectedCallback already cleared every registry timer —
            // drop the render-scoped references so a re-connect rebuilds fresh
            this._setHeightFn = null;
        }

        // Legacy bound container$.on("resize", setHeight) on every draw (the
        // handlers accumulated on the reused container); the base ResizeObserver
        // calls this once per size change — only recalculate the content height,
        // never rebuild the editor (user input must survive a resize)
        _onResize() {
            if (typeof this._setHeightFn === "function") {
                this._setHeightFn();
            }
        }

        // -------------------------------------------------------------------
        // render — the attribute (scalar) and the payload channels are the single
        // state: every render wipes the inner DOM and rebuilds the editor from
        // scratch (the base class coalesces batches into ONE render), so removed
        // notes can never leave stale nodes behind. The internal markup mirrors
        // the legacy drawNoteEditor structure 1:1 so the existing css/items/note.css
        // keeps working unchanged.
        // -------------------------------------------------------------------
        _renderBody() {
            const contentHeight = this._contentHeight,
                cfg = this._config && typeof this._config === "object" ? this._config : {},
                noteID = this._uid + "-note",
                savebtnID = noteID + "-save";
            // wipe the previous render — a full rebuild keeps the element in sync
            // with its attributes/payload without any diffing logic; the CONTENT
            // CONTAINER's children only — the base class owns the container and
            // the frame nodes around it
            this._wipeContent();
            const noteCon$ = this.getRootDiv$("bida-note", noteID);
            if (utils.isDefinedAndNotNull(contentHeight)) {
                noteCon$.css("height", contentHeight);
            }
            const disableSaveButton = () => {
                // the real disabled attribute — the CSS-only look (pointer-events:none)
                // blocks the mouse but NOT keyboard activation (review A11Y)
                $("#" + savebtnID)
                    .parent()
                    .prop("disabled", true)
                    .addClass("pell-button-disabled");
            };
            const highlightArr = [],
                colors = ["#000", "#f77272", "#f7f772", "#8af772", "#72aef7", "#c672f7"];
            // native <option> glyphs cannot be recolored per-option — browsers render
            // option text in the native UI color (black). The select's own `color`
            // style *does* drive the closed box text, so we recolor the select on
            // change (see the change handler below) to show the selected swatch color
            highlightArr.push("<select class=\"pell-button-c-select\">");
            colors.forEach((pElement) => {
                highlightArr.push(`<option value="${pElement}" style="color:${pElement};">&#9632;</option>`);
            });
            highlightArr.push("</select>");
            pell.init({
                element: document.getElementById(noteID),
                onChange: () => {
                    $("#" + savebtnID)
                        .parent()
                        .prop("disabled", false)
                        .removeClass("pell-button-disabled");
                },
                defaultParagraphSeparator: "p",
                styleWithCSS: false,
                classes: {
                    actionbar: "pell-actionbar",
                    button: "pell-button",
                    content: "pell-content",
                    selected: "pell-button-selected"
                },
                actions: [
                    {
                        name: "Save",
                        // pell expects an HTML string for the icon — getIcon$ builds the span, outerHTML gives the string
                        icon: utils.getIcon$("fa-save-as", "pell-button-c", undefined, savebtnID).prop("outerHTML"),
                        title: "Save",
                        result: () => {
                            const content$ = noteCon$.find(".pell-content");
                            utils.loader.start(cfg.itemSel);
                            disableSaveButton();
                            const clob = content$.html(),
                                chunkArr = apex.server.chunk(clob),
                                submitItems = cfg.items2Submit;

                            apex.server.plugin(
                                cfg.ajaxID,
                                {
                                    pageItems: submitItems,
                                    x01: "noteUpload",
                                    x02: cfg.itemID,
                                    f01: chunkArr
                                },
                                {
                                    dataType: "text",
                                    success: () => {
                                        utils.loader.stop(cfg.itemSel);
                                        // the shortnotesaved dynamic action fires on the
                                        // region container — same trigger target as the
                                        // legacy engine draw
                                        $(cfg.containerSel).trigger("shortnotesaved", {
                                            itemID: cfg.itemID,
                                            itemSel: cfg.itemSel,
                                            clob: clob
                                        });
                                        utils.logInfo({
                                            fct: "noteSave",
                                            msg: "Upload successful."
                                        });
                                    },
                                    error: (pJqXHR, pTextStatus, pErrorThrown) => {
                                        // navigation-abort guard: an aborted request
                                        // (browser navigating away) is not a genuine
                                        // failure — suppress the page-level error
                                        // message (foundation helper)
                                        if (utils.isNavigationAbort(pJqXHR, pTextStatus)) {
                                            utils.logInfo({
                                                fct: "noteSave",
                                                msg: "Upload canceled due to page navigation — error display suppressed"
                                            });
                                            return;
                                        }
                                        utils.loader.stop(cfg.itemSel);
                                        apex.message.clearErrors();
                                        apex.message.showErrors([
                                            {
                                                type: "error",
                                                location: ["page"],
                                                message: cfg.errorMessage,
                                                unsafe: false
                                            }
                                        ]);
                                        utils.logError({
                                            fct: "noteSave",
                                            msg: "Error while trying to upload NoteEditor Content",
                                            jqXHR: pJqXHR,
                                            textStatus: pTextStatus,
                                            errorThrown: pErrorThrown
                                        });
                                    }
                                }
                            );
                        }
                    },
                    {
                        name: "Undo",
                        icon: utils.getIcon$("fa-undo", "pell-button-c").prop("outerHTML"),
                        title: "Undo",
                        result: () => {
                            pell.exec("undo", true);
                        }
                    },
                    {
                        name: "Redo",
                        icon: utils.getIcon$("fa-repeat", "pell-button-c").prop("outerHTML"),
                        title: "Redo",
                        result: () => {
                            pell.exec("redo", true);
                        }
                    },
                    {
                        name: "bold",
                        icon: utils.getIcon$("fa-bold", "pell-button-c").prop("outerHTML"),
                        title: "Bold"
                    },
                    {
                        name: "italic",
                        icon: utils.getIcon$("fa-italic", "pell-button-c").prop("outerHTML"),
                        title: "Italic"
                    },
                    {
                        name: "underline",
                        icon: utils.getIcon$("fa-underline", "pell-button-c").prop("outerHTML"),
                        title: "Underline"
                    },
                    {
                        name: "strikethrough",
                        icon: utils.getIcon$("fa-strikethrough", "pell-button-c").prop("outerHTML"),
                        title: "Strikethrough"
                    },
                    {
                        name: "heading1",
                        // heading number goes inside the icon span — append before taking outerHTML
                        icon: utils.getIcon$("fa-header", "pell-button-c").append("<sub>1</sub>").prop("outerHTML"),
                        title: "Heading 1"
                    },
                    {
                        name: "heading2",
                        // heading number goes inside the icon span — append before taking outerHTML
                        icon: utils.getIcon$("fa-header", "pell-button-c").append("<sub>2</sub>").prop("outerHTML"),
                        title: "Heading 2"
                    },
                    {
                        name: "paragraph",
                        icon: utils.getIcon$("fa-paragraph", "pell-button-c").prop("outerHTML")
                    },
                    {
                        name: "olist",
                        icon: utils.getIcon$("fa-list-ol", "pell-button-c").prop("outerHTML"),
                        title: "Ordered List"
                    },
                    {
                        name: "ulist",
                        icon: utils.getIcon$("fa-list-ul", "pell-button-c").prop("outerHTML"),
                        title: "Unordered List"
                    },
                    {
                        name: "checkbox",
                        icon: utils.getIcon$("fa-check-square-o", "pell-button-c").prop("outerHTML"),
                        title: "Checkbox",
                        result: () => {
                            // checkbox glyph inserted into the note content — toggle is wired via delegation below
                            const checkboxIcon$ = utils.getIcon$("fa-square-o").addClass("bida-note-checkbox");
                            // toggle is handled by event delegation on noteCon$ (see below) — no inline handler
                            pell.exec("insertHTML", `<div>${checkboxIcon$.prop("outerHTML")} </div>`);
                        }
                    },
                    {
                        name: "resetformat",
                        icon: utils.getIcon$("fa-eraser", "pell-button-c").prop("outerHTML"),
                        title: "Remove Format",
                        result: () => {
                            pell.exec("removeFormat", true);
                        }
                    },
                    {
                        name: "highlight",
                        icon: highlightArr.join(""),
                        title: "Highlight",
                        result: () => {
                            return;
                        }
                    }
                ]
            });
            noteCon$.on("colorchange", (pEvent, pData) => {
                // remove hilite when black is selected
                if (pData === "#000") {
                    pell.exec("hiliteColor", "#fff");
                } else {
                    pell.exec("hiliteColor", pData);
                }
            });
            // delegated handlers replace the inline onchange/onmousedown that pell used to
            // inject as HTML strings — a jQuery handler on a detached node would be lost on insert
            noteCon$.on("change", ".pell-button-c-select", function () {
                // recolor the select's closed-box glyph to the chosen color — the
                // select element's own `color` style (unlike the <option> style) is
                // honored by the browser, so the box shows the selected swatch color
                $(this).css("color", this.value);
                noteCon$.trigger("colorchange", this.value);
            });
            noteCon$.on("mousedown", ".bida-note-checkbox", function () {
                $(this).toggleClass("fa-check-square-o fa-square-o");
            });
            // the note content arrives via setData() — the engine adapter extracted the
            // legacy itemData shape and ran it through the escape/sanitize gate; shape-guard
            const str = typeof this._data === "string" ? this._data : "",
                content$ = noteCon$.find(".pell-content"),
                setHeight = () => {
                    const actionBarHeight = noteCon$.find(".pell-actionbar").height();
                    content$.css("height", noteCon$.height() - actionBarHeight);
                };

            content$.html(str);
            // editor body semantics (review A11Y): textbox role + multiline; the
            // item title (when one exists) becomes the accessible name
            content$
                .attr("role", "textbox")
                .attr("aria-multiline", "true");
            const noteTitle = this._attrStr("item-title");
            if (utils.isDefinedAndNotNull(noteTitle)) {
                content$.attr("aria-label", $("<div></div>").html(noteTitle).text());
            }
            setHeight();
            disableSaveButton();
            // publish the resize hook — the base ResizeObserver calls _onResize once
            // per size change; only the height recalculation runs (no editor
            // rebuild — user input must survive a resize)
            this._setHeightFn = setHeight;
            // pell icon buttons only carry their name in the native title — removing it
            // leaves them nameless for screen readers, so move it to aria-label first
            noteCon$
                .find(".pell-button")
                .each(function () {
                    const btnTitle = $(this).attr("title");
                    if (btnTitle) {
                        $(this).attr("aria-label", btnTitle);
                    }
                    $(this).removeAttr("title");
                });
            // the highlight-color select has no visible label — name it (review A11Y-4)
            noteCon$
                .find(".pell-button-c-select")
                .attr("aria-label", utils.getApexMessage("APEXIR_HIGHLIGHT"));
        }
    }

    customElements.define("rw-bida-item-note", RwBidaItemNote);
})();
