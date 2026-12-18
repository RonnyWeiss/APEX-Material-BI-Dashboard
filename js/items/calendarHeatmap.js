// js/items/calendarHeatmap.js — <rw-bida-item-calendarheatmap>: the d3JS
// calendar heatmap item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Complex options arrive via the inherited payload channels: the dashboard core
// (js/script.js, drawCalendarHeatmap adapter) resolves the locale-dependent
// options (start of week, abbreviated day/month names — via the host
// apex.locale API) and passes them via setConfig(); the entries arrive via
// setData(). Every HTML-bearing tooltip field is sanitized through the engine's
// escape/sanitize gate (escapeOrSanitizeHTML) BEFORE the entries reach the
// element, so the element renders the given tooltip HTML as-is and stays
// host-agnostic.
//
//   <rw-bida-item-calendarheatmap item-height="200"></rw-bida-item-calendarheatmap>
//   // el.setData([{date:"2026-12-01", value:42, color:"#42b63c"}]); el.setConfig({startOfWeek:"sunday"});
//
// Option transport (see .agents/rules/complex-attributes.md):
//   setData(entries) — entries {date, value, color?, tooltip?, link?,
//     linkTarget?}
//   setConfig(options) — resolved locale options: startOfWeek,
//     localeDays, localeMonths
//   attributes (kebab-case, scalars only): item-height
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js
//
// The rendering window is the last 12 months (like the legacy draw): cells
// from one year ago (next month's 1st) up to the first of next month, laid
// out with the d3JS time intervals (timeSunday/timeMonday week logic).

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-calendarheatmap")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-calendarheatmap requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // formatDate, tooltip, link, ... (js/base.js)
    const utils = window.RoWe.utils;
    const d3JS = d3;
    // standalone defaults — the English fallback the legacy drawCalendarHeatmap
    // used when the apex.locale API is not available (apex.locale only exists
    // on 21.2+); the adapter passes the host-resolved options as the `config`
    // attribute, the internal DEFAULTS only fill what is missing (standalone use)
    const DEFAULTS = {
        startOfWeek: "sunday",
        localeDays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        localeMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    };

    class RwBidaItemCalendarHeatmap extends BidaItemBase {
        static get observedAttributes() {
            return [...super.observedAttributes, "item-height"];
        }

        // The legacy drawCalendarHeatmap re-ran the full svg render on container
        // resize — the base's ResizeObserver drives the same behavior here (a
        // full re-render) instead of a jQuery resize binding.

        // -------------------------------------------------------------------
        // render — the attributes (scalars) and payload channels (setData/
        // setConfig) are the single state: every render wipes the inner DOM and
        // rebuilds the svg from scratch (the base class coalesces batches into
        // ONE render). The rendering logic mirrors the legacy drawCalendarHeatmap
        // 1:1 — data map, cell layout, week logic, month borders, axes. The
        // HTML-bearing tooltip field arrives pre-sanitized (engine gate) and is
        // rendered as-is.
        // -------------------------------------------------------------------
        _renderBody() {
            // null when the item-height attribute is missing (standalone use) —
            // the cell/viewBox math below needs a number, 0 keeps the output
            // syntactically valid instead of emitting "null"/NaN
            const contentHeight = this._contentHeight !== null ? this._contentHeight : 0;
            // the entries arrive via setData() — shape-guard defensively: a
            // malformed payload must not break the whole dashboard
            const entries = this._dataAsArray();
            const cfg = this._mergeConfig(DEFAULTS);
            // wipe the previous render — the CONTENT CONTAINER's children only;
            // the base class owns the container and the frame nodes around it
            this._wipeContent();
            // entries keyed by their date (YYYY-MM-DD) — the legacy substr(0, 10)
            // strips a time part when the host delivers one
            const dataMap = new Map();
            entries.forEach((entry) => {
                if (entry.date) {
                    dataMap.set(entry.date.slice(0, 10), entry);
                }
            });
            // the display window — the last 12 months (legacy drawCalendarHeatmap)
            const date = new Date(),
                defaultCellColor = "#efefef",
                curMonth = date.getMonth(),
                startDate = new Date(date.getFullYear() - 1, curMonth + 1, 1),
                endDate = new Date(date.getFullYear(), curMonth + 1, 1),
                monthsAfterCurrent = cfg.localeMonths.slice(curMonth + 1),
                monthsThroughCurrent = cfg.localeMonths.slice(0, curMonth + 1),
                months = monthsAfterCurrent.concat(monthsThroughCurrent);
            let startMonday = false,
                week = d3JS.timeSunday;
            if (cfg.startOfWeek === "monday") {
                startMonday = true;
                week = d3JS.timeMonday;
            }
            const width = $(this).width(),
                cellSize = width / 53 - 40 / 53,
                cellHeight = contentHeight / 7 - 20 / 7,
                axisCorrect = 40;
            let marginCorrect = 3;
            if (width <= 450) {
                marginCorrect = 1;
            } else if (width <= 640) {
                marginCorrect = 2;
            }
            const svg = d3JS
                .select(this._contentContainer)
                .selectAll("svg")
                .data(d3JS.range(date.getFullYear(), date.getFullYear() + 1))
                .enter()
                .append("svg")
                .attr("role", "img")
                .attr("aria-label", utils.getApexMessage("BIDA.HEATMAP_DESCRIPTION"))
                .attr("viewBox", `0 0 ${width} ${contentHeight}`)
                .attr("width", "100%")
                .attr("height", contentHeight)
                .attr("class", "bida-calendar-heatmap-calendar")
                .append("g")
                .attr("transform", `translate(${(width - cellSize * 53) / 2 + 10}, 15)`);
            svg.append("g")
                .attr("fill", defaultCellColor)
                .attr("stroke", "transparent")
                .attr("stroke-width", "0.1px")
                .selectAll("rect")
                .data(d3JS.timeDays(startDate, endDate))
                .enter()
                .append("rect")
                .attr("rx", 3)
                .attr("ry", 3)
                .attr("class", "bida-calendar-heatmap-day")
                .attr("width", cellSize - (2 * marginCorrect))
                .attr("height", cellHeight - (2 * marginCorrect))
                .attr("transform", `translate(${marginCorrect}, ${marginCorrect})`)
                .attr("x", (d) => {
                    return week.count(startDate, d) * cellSize + marginCorrect / 4;
                })
                .attr("y", (d) => {
                    if (startMonday) {
                        return ((d.getDay() + 6) % 7) * cellHeight + marginCorrect / 4;
                    }
                    return d.getDay() * cellHeight;
                })
                .datum(d3JS.timeFormat("%Y-%m-%d"))
                .attr("fill", (d) => {
                    const entry = dataMap.get(d);
                    if (entry) {
                        return entry.color || defaultCellColor;
                    }
                });
            // only cells that carry data (a fill attribute) get the interaction
            // handlers — the empty cells stay inert like the legacy draw
            const allDays = $(this._contentContainer).find(".bida-calendar-heatmap-day");
            // date key (YYYY-MM-DD) -> cell element — powers the arrow-key
            // navigation (every data cell carries its date as __data__)
            const dayElByKey = new Map();
            // tooltip content for an entry — shared by mouse hover and keyboard focus
            const buildTooltipHtml = (pEntry) => {
                const rows = [];
                const title$ = $("<div>");
                const b$ = $("<b>")
                    .text(`${utils.formatDate(pEntry.date)}: `);
                const span$ = $("<span>")
                    .text(pEntry.value);

                title$
                    .append(b$)
                    .append(span$);
                rows.push(title$);
                if (utils.isDefinedAndNotNull(pEntry.tooltip)) {
                    // the tooltip HTML is sanitized in the engine (gate) — render as-is
                    rows.push($("<div>").html(pEntry.tooltip));
                }
                return this._tooltipHtml(undefined, rows);
            };
            // focus tooltip positioning — jQuery UI position uses pageX/pageY
            // when the `of` target carries preventDefault (a FocusEvent has
            // neither), so pass a synthetic MouseEvent-like object built from
            // the focused cell's viewport position
            const showCellTooltip = (pDayEl) => {
                const entry = dataMap.get(pDayEl.__data__);
                if (!entry) {
                    return;
                }
                utils.tooltip.show(buildTooltipHtml(entry));
                const rect = pDayEl.getBoundingClientRect();
                utils.tooltip.setPosition({
                    pageX: rect.left + window.scrollX,
                    pageY: rect.top + window.scrollY,
                    preventDefault: function () {},
                    target: pDayEl
                });
            };
            // arrow-key navigation between the data cells — Left/Right step one
            // day, Up/Down step one week; the target cell must carry data (the
            // empty cells stay inert), the roving tabindex follows the focus
            const moveCellFocus = (pDayEl, pDayDelta, pWeekDelta) => {
                const parts = String(pDayEl.__data__).split("-"),
                    targetDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]) + pDayDelta + pWeekDelta * 7),
                    targetKey = targetDate.getFullYear() + "-" + String(targetDate.getMonth() + 1).padStart(2, "0") + "-" + String(targetDate.getDate()).padStart(2, "0"),
                    targetEl = dayElByKey.get(targetKey);
                if (!targetEl) {
                    return;
                }
                pDayEl.setAttribute("tabindex", "-1");
                targetEl.setAttribute("tabindex", "0");
                targetEl.focus();
            };
            $.each(allDays, function () {
                const day = $(this)[0];
                if (day.hasAttribute("fill")) {
                    dayElByKey.set(day.__data__, day);
                    // accessible name for keyboard/screen-reader focus — the
                    // tooltip content as plain text (date: value)
                    const dayEntry = dataMap.get(day.__data__);
                    day.setAttribute("aria-label", `${utils.formatDate(dayEntry.date)}: ${dayEntry.value}`);
                    d3JS.select(day)
                        .on("mouseover", (event, d) => {
                            const entry = dataMap.get(d);

                            if (entry) {
                                utils.tooltip.show(buildTooltipHtml(entry));
                            }
                        })
                        .on("mouseout", () => {
                            utils.tooltip.hide();
                        })
                        .on("mousemove", (event) => {
                            utils.tooltip.setPosition(event);
                        })
                        .on("focus", () => {
                            showCellTooltip(day);
                        })
                        .on("blur", () => {
                            utils.tooltip.hide();
                        })
                        .on("keydown", (event, d) => {
                            let dayDelta = 0,
                                weekDelta = 0;
                            if (event.key === "ArrowRight") {
                                dayDelta = 1;
                            } else if (event.key === "ArrowLeft") {
                                dayDelta = -1;
                            } else if (event.key === "ArrowDown") {
                                weekDelta = 1;
                            } else if (event.key === "ArrowUp") {
                                weekDelta = -1;
                            } else if (event.key === "Enter") {
                                // same activation as click — follow the entry link
                                const entry = dataMap.get(d);
                                if (entry && utils.isDefinedAndNotNull(entry.link)) {
                                    utils.link(entry.link, entry.linkTarget);
                                }
                                return;
                            } else {
                                return;
                            }
                            // arrows must not scroll the page while navigating
                            event.preventDefault();
                            moveCellFocus(day, dayDelta, weekDelta);
                        })
                        .on("click", (event, d) => {
                            const entry = dataMap.get(d);
                            if (entry && utils.isDefinedAndNotNull(entry.link)) {
                                utils.link(entry.link, entry.linkTarget);
                            }
                        });
                }
            });
            // roving tabindex — exactly one data cell is a tab stop (the most
            // recent one; the DOM order is chronological); arrow keys move it
            const dayEls = Array.from(dayElByKey.values());
            $.each(dayEls, function (i) {
                this.setAttribute("tabindex", i === dayEls.length - 1 ? "0" : "-1");
            });
            svg.append("g")
                .attr("fill", "none")
                .attr("stroke", "var(--bida-region-border-color)")
                .attr("stroke-width", "1px")
                .selectAll("path")
                .data(d3JS.timeMonths(startDate, endDate))
                .enter()
                .append("path")
                .attr("class", "bida-calendar-heatmap-month")
                .attr("d", (d) => {
                    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0),
                        startWeekday = startMonday ? (d.getDay() + 6) % 7 : d.getDay(),
                        startWeek = week.count(startDate, d),
                        endWeekday = startMonday ? (monthEnd.getDay() + 6) % 7 : monthEnd.getDay(),
                        endWeek = week.count(startDate, monthEnd);
                    return `M${(startWeek + 1) * cellSize
                        }, ${startWeekday * cellHeight}H${startWeek * cellSize}V${7 * cellHeight}H${endWeek * cellSize}V${(endWeekday + 1) * cellHeight}H${(endWeek + 1) * cellSize}V0H${(startWeek + 1) * cellSize}Z`;
                });
            const xAxisScale = d3JS
                .scaleBand()
                .domain(months)
                .range([0, width - axisCorrect]);
            const xAxis = d3JS.axisTop(xAxisScale).tickSize(0);
            svg
                .append("g")
                .call(xAxis)
                .selectAll("path")
                .attr("stroke", "transparent");
            const yAxisScale = d3JS
                .scaleBand()
                .domain(cfg.localeDays)
                .range([0, contentHeight - 20]);
            const yAxis = d3JS.axisLeft(yAxisScale).tickSize(0);
            svg
                .append("g")
                .call(yAxis)
                .selectAll("path")
                .attr("stroke", "transparent");

            svg
                .selectAll("text")
                .attr("class", "bida-calendar-heatmap-text");
        }
    }

    customElements.define("rw-bida-item-calendarheatmap", RwBidaItemCalendarHeatmap);
})();
