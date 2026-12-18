// js/items/table.js — <rw-bida-item-table>: the table item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Complex options arrive via the inherited payload channels: the dashboard core
// (js/script.js, drawTable adapter) bridges the itemData shape via setData() —
// an object {header: [...], data: [[...]]}. Every HTML-bearing field
// (header/cell text) is sanitized through the engine's escape/sanitize gate
// (escapeOrSanitizeHTML) BEFORE it reaches the element, so the element renders
// the given HTML as-is and stays host-agnostic.
//
//   <rw-bida-item-table item-height="300"></rw-bida-item-table>
//   // el.setData({header:[{text:"Name"}], data:[[{text:"Acme"}]]}); el.setConfig({cells:{...}});
//
// Option transport (see .agents/rules/complex-attributes.md):
//   setData(payload) — {header, data}
//   setConfig(options) — the region's table style config
//   attributes (kebab-case, scalars only): item-height, oversize
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js
//
// The config payload carries the region's table style config used as the
// fallback for every per-cell style
// (headerData.background || config.cells.background, ...). Without it the
// internal DEFAULTS below — the canonical defaults — apply, so the element
// works standalone.

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-table")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-table requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // ... (js/base.js)
    const utils = window.RoWe.utils;
    // standalone defaults — the canonical source for these options (the engine
    // carries no duplicate); the adapter passes the region table config as the
    // `config` attribute when available
    const DEFAULTS = {
        header: {
            background: null,
            textAlign: "left",
            color: null,
            border: "1px solid var(--ut-component-border-color)"
        },
        cells: {
            background: null,
            textAlign: "left",
            color: "inherit",
            border: "1px solid var(--ut-component-border-color)"
        },
        evenRow: {
            background: null,
            textAlign: "left",
            color: "inherit",
            borderBottom: "1px solid var(--ut-component-border-color)"
        },
        oddRow: {
            background: null,
            textAlign: "left",
            color: "inherit",
            borderBottom: "1px solid var(--ut-component-border-color)"
        }
    };

    class RwBidaItemTable extends BidaItemBase {
        static get observedAttributes() {
            return [...super.observedAttributes, "item-height", "oversize"];
        }

        // -------------------------------------------------------------------
        // render — the attributes (scalars) and payload channels (setData/
        // setConfig) are the single state: every render rebuilds the inner DOM
        // from scratch (the base class coalesces batches into ONE render), so
        // removed rows can never leave stale nodes behind. The internal markup
        // mirrors the legacy drawTable structure 1:1 so the existing
        // css/items/table.css keeps working unchanged.
        // -------------------------------------------------------------------
        _renderBody() {
            const oversize = this._attrBool("oversize", false),
                contentHeight = this._contentHeight;
            // the payload arrives via setData() — shape-guard defensively: a
            // malformed payload must not break the whole dashboard
            let payload = null;
            if (this._data && typeof this._data === "object") {
                payload = this._data;
            }
            // style fallbacks: the engine-merged config payload wins, the
            // internal DEFAULTS fill every group that is missing from it
            const cfg = this._mergeConfig(DEFAULTS);
            // wipe the previous render — a full rebuild keeps the element in sync
            // with its attributes without any diffing logic; the CONTENT CONTAINER's
            // children only — the base class owns the container and the frame nodes
            // around it
            this._wipeContent();
            const table$ = $("<table></table>")
                .addClass("bida-item-table");
            // valid table structure (thead/tr) and column scope are required so screen
            // readers can announce which header belongs to which column
            const tableHead$ = $("<thead></thead>"),
                tableHeadRow$ = $("<tr></tr>");
            if (payload && utils.isDefinedAndNotNull(payload.header) && payload.header.length > 0) {
                $.each(payload.header, (idx, headerData) => {
                    if (headerData && utils.isDefinedAndNotNull(headerData.text)) {
                        const header$ = $("<th></th>")
                            .addClass("bida-item-table-header")
                            .attr("scope", "col") // mark as column header for screen readers
                            .css("background-color", headerData.background || cfg.header.background)
                            .css("text-align", headerData.textAlign || cfg.header.textAlign)
                            .css("color", headerData.color || cfg.header.color)
                            .css("border", headerData.border || cfg.header.border);

                        // sanitized in the adapter (escapeOrSanitizeHTML gate) — render as-is
                        header$.html(headerData.text);
                        tableHeadRow$.append(header$);
                    }
                });
                tableHead$.append(tableHeadRow$);
                table$.append(tableHead$);
            }
            const tableBody$ = $("<tbody></tbody>");
            if (payload && utils.isDefinedAndNotNull(payload.data) && payload.data.length > 0) {
                $.each(payload.data, (idx, rowData) => {
                    const row$ = $("<tr></tr>")
                        .addClass("bida-item-table-row");
                    if (idx % 2 === 0) {
                        row$
                            .addClass("bida-item-table-row-even")
                            .css("background-color", cfg.evenRow.background)
                            .css("text-align", cfg.evenRow.textAlign)
                            .css("color", cfg.evenRow.color)
                            .css("border-bottom", cfg.evenRow.borderBottom);
                    } else {
                        row$
                            .addClass("bida-item-table-row-odd")
                            .css("background-color", cfg.oddRow.background)
                            .css("text-align", cfg.oddRow.textAlign)
                            .css("color", cfg.oddRow.color)
                            .css("border-bottom", cfg.oddRow.borderBottom);
                    }
                    $.each(rowData, (cIdx, cellData) => {
                        if (cellData && utils.isDefinedAndNotNull(cellData.text)) {
                            const cell$ = $("<td></td>")
                                .addClass("bida-item-table-cell")
                                .css("background-color", cellData.background || cfg.cells.background)
                                .css("text-align", cellData.textAlign || cfg.cells.textAlign)
                                .css("color", cellData.color || cfg.cells.color)
                                .css("border", cellData.border || cfg.cells.border);
                            // sanitized in the adapter — render as-is
                            cell$.html(cellData.text);
                            row$.append(cell$);
                        }
                    });
                    tableBody$.append(row$);
                });
            }
            table$.append(tableBody$);
            // fixed height + overflow styling unless the item is oversize.
            // The height goes on a WRAPPER div, never on the <table> itself:
            // a fixed height on a table box triggers the CSS table height
            // distribution — the browser stretches the rows to fill it (the
            // cells' own CSS height in css/items/table.css is treated as a
            // MINIMUM only, so the cells get inflated to fit the item height).
            // The wrapper is the fixed-height scroll box; the table keeps its
            // natural height, so the cell heights stay exactly as configured.
            if (oversize !== true && contentHeight !== null) {
                const scrollBox$ = $("<div></div>").css({
                    height: contentHeight,
                    "overflow-y": "auto",
                    position: "relative"
                }).append(table$);
                $(this._contentContainer).append(scrollBox$);
                this._overflowStyling(scrollBox$);
            } else {
                $(this._contentContainer).append(table$);
            }
        }

    }

    customElements.define("rw-bida-item-table", RwBidaItemTable);
})();