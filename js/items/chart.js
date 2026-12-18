// js/items/chart.js — <rw-bida-item-chart>: the chart item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Complex options arrive via the inherited payload channels: the dashboard core
// (js/script.js, drawChart adapter) resolves the config precedence (per-item
// itemConfig → region chart config → hardcoded defaults, via
// setObjectParameter) and passes the resolved options object via setConfig() —
// mirroring the element's internal DEFAULTS shape; the value rows arrive via
// setData(). The HTML-bearing tooltip field of every value row is sanitized
// through the engine's escape/sanitize gate (escapeOrSanitizeHTML) BEFORE the
// rows reach the element, so the element renders the given tooltip HTML as-is
// and stays host-agnostic.
//
//   <rw-bida-item-chart item-height="300"></rw-bida-item-chart>
//   // el.setData([{seriesID:"s1", x:"a", y:1}]); el.setConfig({chartTitle:"..."});
//
// Option transport (see .agents/rules/complex-attributes.md):
//   setData(rows) — value rows {seriesID, x, y, z?, color?, type?, label?,
//     groupID?, yAxis?, tooltip?, link?, linkTarget?}
//   setConfig(options) — resolved chart options
//   attributes (kebab-case, scalars only): item-height
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js
//
// Requires the vendored billboard.js (window.bb) and d3 (window.d3) globals —
// the same load order as the engine (vendor libs first).

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-chart")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-chart requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // groupObjectArray, themeColor, cutString, link, ... (js/base.js)
    const utils = window.RoWe.utils;
    const d3JS = d3;
    // unit suffix helper — appends the unit only when one is defined (an undefined unit would concatenate as "undefined" / produce NaN)
    const withUnit = (pValue, pUnit) => utils.isDefinedAndNotNull(pUnit) ? pValue + pUnit : pValue;
    // standalone defaults — the canonical source for these options (the engine
    // carries no duplicate); the adapter passes the fully resolved options as the
    // `config` attribute, the internal DEFAULTS only fill what is missing
    const DEFAULTS = {
        axisLabelPosition: "inner3",
        // standard margin added to the computed auto left/right (and the arc-family
        // left/right inset): breathing room so labels never sit hard against the
        // chart edge — the DEFAULT for the `autoPaddingMargin` config option
        // (per-item itemConfig / region chartConf override it per chart)
        autoPaddingMargin: 10,
        background: null,
        // render axis charts on canvas for performance; arc-family types (pie, donut, gauge, polar, radar) automatically fall back to svg, treemap is forced to svg by the element (canvas text is unreachable by the CSS halo rules)
        renderCanvas: true,
        chartTitle: null,
        gauge: {
            min: 0,
            max: null,
            type: "single",
            width: null,
            arcMinWidth: null,
            fullCircle: false,
            title: null,
            axisLabels: true
        },
        grid: {
            x: true,
            y: true
        },
        legend: {
            position: "right",
            show: true
        },
        line: {
            step: "step"
        },
        padding: {
            bottom: null,
            left: null,
            right: null,
            top: null
        },
        rotateAxis: false,
        showDataPoints: true,
        showAbsoluteValues: false,
        threshold: 0.05,
        tooltip: {
            grouped: true,
            show: true
        },
        transitionDuration: 200,
        x: {
            axisHeight: null,
            label: "x Axis",
            timeFormat: "%Y-%m-%dT%H:%M:%S",
            type: "category",
            tick: {
                cutAfter: 30,
                maxNumber: 25,
                multiline: false,
                rotation: 60,
                autoRotate: true,
                timeFormat: "%y-%m-%d %H:%M",
                fit: true
            }
        },
        y: {
            label: "y Axis 1",
            log: false,
            max: null,
            min: null,
            unit: null,
            tick: {
                maxNumber: null
            }
        },
        y2: {
            label: "y Axis 2",
            log: false,
            max: null,
            min: null,
            unit: null,
            tick: {
                maxNumber: null
            }
        },
        zoom: {
            enabled: true,
            type: "scroll",
            rescale: false
        }
    };
    // the arc-family chart types — ONE list drives both behaviors: they render as
    // svg regardless of the render mode and switch the zoom off (zoom does not
    // make sense on arc geometry); funnel joins because it has no axes either
    // (billboard renders it svg-only on its own, the list only feeds zoom + padding)
    const ARC_TYPES = ["pie", "donut", "gauge", "polar", "radar", "treemap", "funnel"];
    // the value transport for one row — what ends up as the billboard column
    // value: the classic y (or {y, z}, z = bubble radius, legal even when 0),
    // plus the two ranged shapes that billboard's getRangedData reads BY KEY:
    // candlestick rows carry {open, high, low, close}, area-range rows carry
    // {high, mid, low} — passed through untouched
    const transportRowValue = (pRow) => {
        if (!pRow) {
            return null;
        }
        if (utils.isDefinedAndNotNull(pRow.open) && utils.isDefinedAndNotNull(pRow.high) && utils.isDefinedAndNotNull(pRow.low) && utils.isDefinedAndNotNull(pRow.close)) {
            return {
                open: pRow.open,
                high: pRow.high,
                low: pRow.low,
                close: pRow.close
            };
        }
        if (utils.isDefinedAndNotNull(pRow.high) && utils.isDefinedAndNotNull(pRow.mid) && utils.isDefinedAndNotNull(pRow.low)) {
            return {
                high: pRow.high,
                mid: pRow.mid,
                low: pRow.low
            };
        }
        // z is a legal value even when 0 (bubble size) —
        // a truthy check would silently drop it
        if (utils.isDefinedAndNotNull(pRow.z)) {
            return {
                y: pRow.y,
                z: pRow.z
            };
        }
        return pRow.y !== null && pRow.y !== undefined ? pRow.y : null;
    };
    // zero-width-space prefix the grouping util puts on every series key —
    // the workaround for object sort of numbers (see utils.groupObjectArray)
    const specialStr = "\u200b";
    // ---------------------------------------------------------------------------
    // auto padding (axis charts) — per padding side: a NUMBER passes through
    // untouched (per-item itemConfig / region config precedence stays as-is);
    // anything else (absent/null/the string "auto") marks the side for engine
    // computation: left from the widest y tick label + the autoPaddingMargin
    // default, right from the last label's horizontal extent (+ the standard
    // margin only when a y2 axis is shown),
    // bottom from the rotated/multiline x label extent, top from
    // PADDING_STANDARD_INSET. Arc-family charts have no tick labels — their
    // non-number sides get left/right = autoPaddingMargin default, bottom/top =
    // PADDING_STANDARD_INSET. Computed values are quantized to PADDING_QUANT
    // steps so jittering demo values cannot churn the structure key (no chart
    // rebuild on refresh).
    // ---------------------------------------------------------------------------
    const PADDING_AUTO = "auto";
    const PADDING_QUANT = 8;
    // standard inset for the sides without a tick-label signal (arc-family
    // bottom/top, axis top) when nothing is given (the values the demo
    // fixtures used to carry on the pie/gauge items)
    const PADDING_STANDARD_INSET = 5;
    let measureCtx = null;
    const measureTextWidth = (pText, pFontSize, pFontFamily) => {
        if (!pText) {
            return 0;
        }
        if (!measureCtx) {
            measureCtx = document.createElement("canvas").getContext("2d");
        }
        measureCtx.font = pFontSize + "px " + pFontFamily;
        return measureCtx.measureText(pText).width;
    };
    const resolvedTickFont = () => {
        const bodyStyle = document.body ? window.getComputedStyle(document.body) : null;
        return {
            family: (bodyStyle && bodyStyle.fontFamily) || "sans-serif",
            size: (bodyStyle && parseInt(bodyStyle.fontSize, 10)) || 12
        };
    };
    const quantize = (pValue) => Math.ceil(Math.max(0, pValue) / PADDING_QUANT) * PADDING_QUANT;

    class RwBidaItemChart extends BidaItemBase {
        static get observedAttributes() {
            return [...super.observedAttributes, "item-height"];
        }

        constructor() {
            super();
            // the live billboard instance — destroyed on disconnect and on every
            // structure-changing re-render; data-only updates go through chart.load()
            // in place (the transition preserves zoom + view state)
            this._chart = null;
            this._chartCont$ = null;
            // structure key of the current chart — data/config shape inputs that
            // force a full rebuild when they change; equal keys → chart.load()
            // live reference for the tooltip/link closures — they read this._seriesData
            // so an in-place data update (chart.load) never shows stale rows
            this._seriesData = null;
        }

        // -------------------------------------------------------------------
        // lifecycle hooks (base class calls these from connected/disconnectedCallback)
        // -------------------------------------------------------------------
        _teardown() {
            // the base disconnectedCallback already cleared every registry timer —
            // destroy the chart so the instance and its listeners are released and
            // a re-connect rebuilds from the attributes like a fresh legacy draw did
            this._destroyChart();
            this._seriesData = null;
        }

        // The legacy drawChart kept its chart instance and called chart.resize on
        // container resize (zoom state survives) — the base's ResizeObserver drives
        // the same behavior here instead of a full attribute re-render.
        _onResize() {
            this._debounceResize(() => {
                if (this._chart) {
                    this._chart.resize({
                        height: this._contentHeight
                    });
                }
            });
        }

        _destroyChart() {
            if (this._chart) {
                this._chart.destroy();
                this._chart = null;
            }
            this._chartCont$ = null;
        }

        // -------------------------------------------------------------------
        // padding resolution — see the PADDING_AUTO comment at the top of this
        // file: numbers pass through untouched, absent/null/"auto" sides are
        // computed (standard margins fill the sides without a tick-label signal);
        // arc-family charts get the standard inset for those sides
        // -------------------------------------------------------------------
        _resolvePadding(pCfg, pRows, pxCatObj, pUniformType, pY2Show, pXTitlePos, pYTitlePos) {
            // side classification: a number passes through, absent/null/"auto"
            // marks the side for engine computation
            const sideValue = (pSide) => (pCfg.padding ? pCfg.padding[pSide] : null);
            const padding = {
                left: null,
                right: null,
                bottom: null,
                top: null
            };
            const autoSides = {
                left: false,
                right: false,
                bottom: false,
                top: false
            };
            ["left", "right", "bottom", "top"].forEach((pSide) => {
                const pValue = sideValue(pSide);
                if (typeof pValue === "number") {
                    padding[pSide] = pValue;
                } else if (pValue === PADDING_AUTO || pValue === null || pValue === undefined) {
                    autoSides[pSide] = true;
                }
                // any other non-number value stays null -> billboard's default
            });
            // the standard margin breathing room — config option (`autoPaddingMargin`),
            // element DEFAULTS as fallback
            const standardMargin = typeof pCfg.autoPaddingMargin === "number" ? pCfg.autoPaddingMargin : DEFAULTS.autoPaddingMargin;
            // arc-family charts have no tick labels — the standard inset fills
            // every side that is not an explicit number
            if (ARC_TYPES.indexOf(pUniformType) >= 0) {
                if (autoSides.left) {
                    padding.left = standardMargin;
                }
                if (autoSides.right) {
                    padding.right = standardMargin;
                }
                if (autoSides.bottom) {
                    padding.bottom = PADDING_STANDARD_INSET;
                }
                if (autoSides.top) {
                    padding.top = PADDING_STANDARD_INSET;
                }
                return padding;
            }
            const needsAuto = ["left", "right", "bottom", "top"].some((pSide) => autoSides[pSide]);
            if (!needsAuto) {
                return padding;
            }
            const font = resolvedTickFont();
            const lineHeight = font.size * 1.2;
            // left — the widest y tick label (value-range extremes + unit suffix)
            const unit = utils.isDefinedAndNotNull(pCfg.y.unit) ? pCfg.y.unit : "";
            const yValues = pRows.filter((pRow) => pRow && typeof pRow.y === "number").map((pRow) => pRow.y);
            if (typeof pCfg.y.min === "number") {
                yValues.push(pCfg.y.min);
            }
            if (typeof pCfg.y.max === "number") {
                yValues.push(pCfg.y.max);
            }
            const yLabelCandidates = yValues.length ? [Math.min.apply(null, yValues), Math.max.apply(null, yValues), 0] : [0];
            let maxYWidth = 0;
            yLabelCandidates.forEach((pValue) => {
                maxYWidth = Math.max(maxYWidth, measureTextWidth(String(pValue) + unit, font.size, font.family));
            });
            // x tick labels — the longest category (cut like the tick format does)
            // or a formatted timeseries sample
            let xLabels = [];
            if (pCfg.x.type === "category") {
                xLabels = Object.keys(pxCatObj || {}).map((pKey) => {
                    return typeof pCfg.x.tick.cutAfter === "number" ? utils.cutString(pKey, pCfg.x.tick.cutAfter) : pKey;
                });
            } else if (pCfg.x.type === "timeseries") {
                const pSample = pRows.find((pRow) => pRow && pRow.x);
                if (pSample) {
                    try {
                        xLabels = [d3JS.timeFormat(pCfg.x.tick.timeFormat)(new Date(pSample.x))];
                    } catch (e) {
                        utils.logError({
                            fct: "_resolvePadding",
                            msg: "Error while trying to format the timeseries sample for the auto padding",
                            err: e,
                            uid: this._uid
                        });
                        xLabels = [String(pSample.x)];
                    }
                }
            }
            let maxXWidth = 0;
            xLabels.forEach((pLabel) => {
                maxXWidth = Math.max(maxXWidth, measureTextWidth(pLabel, font.size, font.family));
            });
            // rotated/multiline x label extent — the rotated label box's vertical
            // extent (width*sin(theta) + lineHeight*cos(theta)); multiline adds a line
            const theta = ((pCfg.x.tick.rotation || 0) * Math.PI) / 180;
            if (autoSides.left) {
                padding.left = quantize(maxYWidth + PADDING_QUANT) + standardMargin;
            }
            if (autoSides.bottom) {
                const rotExtent = maxXWidth * Math.sin(theta) + lineHeight * Math.cos(theta);
                padding.bottom = quantize(rotExtent + (pCfg.x.tick.multiline ? lineHeight : 0));
            }
            // right — the last x tick label's horizontal extent beyond its tick.
            // Without a y2 axis NO standardMargin is added: the overflowing label
            // sits flush at the chart edge (the empty right band reads smaller).
            // With a y2 axis its tick labels live entirely on the right (mirror of
            // the left y labels), so the side must fit both extents — take the max
            // and add the standard margin, same as the left side
            if (autoSides.right) {
                let rightExtent = (maxXWidth * Math.cos(theta)) / 2;
                if (pY2Show) {
                    const y2Unit = utils.isDefinedAndNotNull(pCfg.y2.unit) ? pCfg.y2.unit : "";
                    const y2Values = [];
                    if (typeof pCfg.y2.min === "number") {
                        y2Values.push(pCfg.y2.min);
                    }
                    if (typeof pCfg.y2.max === "number") {
                        y2Values.push(pCfg.y2.max);
                    }
                    // y2 auto-scales to the y2 series data (the rows' y values) —
                    // use that range as tick candidate when min/max are unset
                    if (!y2Values.length) {
                        const y2RowValues = pRows.filter((pRow) => pRow && typeof pRow.y === "number").map((pRow) => pRow.y);
                        if (y2RowValues.length) {
                            y2Values.push(Math.min.apply(null, y2RowValues), Math.max.apply(null, y2RowValues));
                        }
                    }
                    let y2Width = 0;
                    y2Values.forEach((pValue) => {
                        y2Width = Math.max(y2Width, measureTextWidth(String(pValue) + y2Unit, font.size, font.family));
                    });
                    rightExtent = Math.max(rightExtent, y2Width + PADDING_QUANT);
                }
                padding.right = quantize(rightExtent) + (pY2Show ? standardMargin : 0);
            }
            // top — no tick labels live there; the standard inset is the fallback
            if (autoSides.top) {
                padding.top = PADDING_STANDARD_INSET;
            }
            // outer axis-title placement pushes the title outside the tick-label
            // band: the position WORD picks the band (left/right/center -> horizontal
            // title in the bottom band, top/middle/bottom -> vertical title in the
            // left band; billboard draws the outer title beyond the tick band — the
            // Axis.js offset adds maxTickWidth there). The caller passes the
            // rotateAxis-swapped position strings, so the swap is handled for free.
            // Only auto sides are extended (numeric sides pass through per the
            // per-side contract); the title extent of a rotated title equals the
            // line height in its reading direction
            const titleBand = (pPos, pTitle) => {
                if (typeof pPos !== "string" || pPos.indexOf("outer") !== 0 || !utils.isDefinedAndNotNull(pTitle)) {
                    return null;
                }
                const pWord = pPos.split("-")[1];
                return ["left", "right", "center"].indexOf(pWord) >= 0 ? "bottom" : "left";
            };
            const titleAdd = lineHeight + standardMargin;
            const xBand = titleBand(pXTitlePos, pCfg.x ? pCfg.x.label : null);
            const yBand = titleBand(pYTitlePos, pCfg.y ? pCfg.y.label : null);
            if ((xBand === "bottom" || yBand === "bottom") && autoSides.bottom) {
                padding.bottom += titleAdd;
            }
            if ((xBand === "left" || yBand === "left") && autoSides.left) {
                padding.left += titleAdd;
            }
            return padding;
        }

        // -------------------------------------------------------------------
        // render — the attributes (scalars) and payload channels (setData/
        // setConfig) are the single state (the base class coalesces batches into
        // ONE render). The structure key (full billboard config minus the column
        // values) decides between two paths: identical key → the live billboard
        // instance updates the values in place via chart.load() (transition
        // animation, zoom/view state survives); changed key → full rebuild
        // (destroy + wipe + generate). The rendering logic mirrors the legacy
        // drawChart 1:1 — data transformation, axis/zoom derivation and the
        // billboard config. The HTML-bearing tooltip field arrives pre-sanitized
        // (engine gate) and is rendered as-is.
        // -------------------------------------------------------------------
        _renderBody() {
            const contentHeight = this._contentHeight;
            // the value rows arrive via setData() — shape-guard defensively: a
            // malformed payload must not break the whole dashboard
            const rows = this._dataAsArray();
            const cfg = this._mergeConfig(DEFAULTS);
            const seriesData = utils.groupObjectArray(rows, "seriesID");
            // live reference for the tooltip/link closures — they read this._seriesData
            // at call time, so the in-place chart.load() path (which reuses the
            // closures bound to the first render) never resolves stale rows
            this._seriesData = seriesData;
            // sort the rows by time when the x axis is a time series — the sort
            // order drives the tooltip index mapping (legacy sortArrByTime)
            if (cfg.x.type === "timeseries") {
                this._sortArrByTime(rows, cfg.x.timeFormat, d3JS);
            }
            // click on a data point follows the row link — the lookup mirrors the
            // legacy executeLink (grouped series object, point index, link/target).
            // reads this._seriesData (live), never a render-local capture — the
            // in-place chart.load() path reuses the closures bound to the first
            // render, so they must resolve links against the current rows
            const executeLink = (pData) => {
                const key = specialStr + decodeURIComponent(pData.id);
                let index = pData.index;
                const liveSeriesData = this._seriesData;
                if (liveSeriesData && liveSeriesData[key]) {
                    const seriesObj = liveSeriesData[key];
                    if (seriesObj.length === 1) {
                        index = 0;
                    }
                    if (seriesObj[index] && seriesObj[index].link) {
                        utils.link(seriesObj[index].link, seriesObj[index].linkTarget);
                    }
                }
            };
            const chartTitle = cfg.chartTitle !== null && cfg.chartTitle !== undefined ? String(cfg.chartTitle) : "";
            const background = cfg.background;
            let backJSON = null;
            if (utils.isDefinedAndNotNull(background)) {
                backJSON = {
                    color: background
                };
            }
            // the gauge axis label extent switch (legacy gaugeAxisLabels)
            const gaugeAxisLabels = cfg.gauge.axisLabels;
            // x axis derivation — name, time format, tick format (legacy drawChart)
            let xName = null;
            let xAxisTimeFormat = null;
            let xTickFormat = null;
            if (cfg.x.type === "category" || cfg.x.type === "timeseries") {
                xName = "x";
            }
            if (cfg.x.type === "timeseries") {
                xAxisTimeFormat = cfg.x.timeFormat;
                xTickFormat = cfg.x.tick.timeFormat;
            }
            if (cfg.x.type === "category") {
                // cut category names that are too long (legacy xTickCutAfter)
                xTickFormat = (index, categoryName) => {
                    return utils.cutString(categoryName, cfg.x.tick.cutAfter);
                };
            }
            // y axis types — only set when log scale (canvas mode warns on null type)
            let yType = null;
            if (cfg.y.log) {
                yType = "log";
            }
            let y2Type = null,
                y2Show = false;
            if (cfg.y2.log) {
                y2Type = "log";
            }
            // axis label positions — the engine-resolved axisLabelPosition maps to
            // the billboard inner/outer positions; rotateAxis swaps the axes (legacy
            // drawChart switch)
            let xAxisLabelPosition = null,
                yAxisLabelPosition = null;
            switch (cfg.axisLabelPosition) {
                case "inner1":
                    xAxisLabelPosition = "inner-left";
                    yAxisLabelPosition = "inner-bottom";
                    break;
                case "inner2":
                    xAxisLabelPosition = "inner-center";
                    yAxisLabelPosition = "inner-middle";
                    break;
                case "inner3":
                    xAxisLabelPosition = "inner-right";
                    yAxisLabelPosition = "inner-top";
                    break;
                case "outer1":
                    xAxisLabelPosition = "outer-left";
                    yAxisLabelPosition = "outer-bottom";
                    break;
                case "outer2":
                    xAxisLabelPosition = "outer-center";
                    yAxisLabelPosition = "outer-middle";
                    break;
                case "outer3":
                    xAxisLabelPosition = "outer-right";
                    yAxisLabelPosition = "outer-top";
                    break;
                default:
                    break;
            }
            if (cfg.rotateAxis) {
                const xAxisLabelPositionTmp = xAxisLabelPosition;
                xAxisLabelPosition = yAxisLabelPosition;
                yAxisLabelPosition = xAxisLabelPositionTmp;
            }
            // zoom and subchart derivation (legacy drawChart)
            const zoomType = cfg.zoom.type;
            let showSubChart = false,
                zoomEnabled = cfg.zoom.enabled;
            if (zoomEnabled) {
                if (zoomType === "scroll") {
                    showSubChart = false;
                } else if (zoomType === "subchart") {
                    showSubChart = true;
                    zoomEnabled = false;
                } else if (zoomType === "drag") {
                    zoomEnabled = true;
                    showSubChart = false;
                }
            } else {
                showSubChart = false;
            }
            // build the billboard color.pattern array from the APEX UT / Theme
            // Roller palette (--u-color-N via utils.themeColor) so the chart logic
            // owns the palette; without this, billboard.js parses the .bb-color-
            // pattern css value which is only static
            const themeColorPattern = [];
            for (let i = 0; i < 10; i++) {
                const c = utils.themeColor(i);
                if (c && themeColorPattern.indexOf(c) === -1) {
                    themeColorPattern.push(c);
                }
            }
            // Prepare Data for Render
            const dataArr = [],
                categoriesArr = [],
                groupsArr = [],
                colorsJSON = {},
                typesJSON = {},
                axesJSON = {},
                namesJSON = {},
                groupJSON = {},
                xCatObj = utils.groupObjectArray(rows, "x");
            if (cfg.x.type === "category" || cfg.x.type === "timeseries") {
                // add categories or time values to the x axis when the correct type is set
                categoriesArr.push("x");
                const xCatArr = Object.keys(xCatObj);
                $.each(xCatArr, (dIdx, dataValues) => {
                    categoriesArr.push(dataValues.replace(specialStr, ""));
                });
            }
            dataArr.push(categoriesArr);
            // transform the rows into billboard columns — one column per series
            let ownTooltip = false;
            $.each(seriesData, (idx, seriesRows) => {
                let series;
                if (seriesRows[0] && seriesRows[0].seriesID) {
                    series = seriesRows[0];
                    const dataKey = encodeURIComponent(series.seriesID);
                    colorsJSON[dataKey] = series.color;
                    typesJSON[dataKey] = series.type;
                    // the arc-family types always render as svg — and switch zoom off
                    if (ARC_TYPES.indexOf(series.type) >= 0) {
                        zoomEnabled = false;
                    }
                    if (utils.isDefinedAndNotNull(series.tooltip)) {
                        ownTooltip = true;
                    }
                    axesJSON[dataKey] = series.yAxis || "y";
                    if (utils.isDefinedAndNotNull(series.groupID)) {
                        const groupID = encodeURIComponent(series.groupID.toString());
                        if (groupJSON[groupID]) {
                            groupJSON[groupID].push(dataKey);
                        } else {
                            groupJSON[groupID] = [];
                            groupJSON[groupID].push(dataKey);
                        }
                    }
                    if (series.yAxis === "y2") {
                        y2Show = true;
                    }
                    namesJSON[dataKey] = utils.isDefinedAndNotNull(series.label) ? series.label : dataKey;
                    const arr = [];
                    arr.push(dataKey);
                    if (cfg.x.type === "category" || cfg.x.type === "timeseries") {
                        $.each(xCatObj, (dIdx, dataValues) => {
                            let matchedRow = null;
                            $.each(dataValues, (sIdx, sDataValues) => {
                                if (encodeURIComponent(sDataValues.seriesID) === dataKey) {
                                    matchedRow = sDataValues;
                                }
                            });
                            arr.push(transportRowValue(matchedRow));
                        });
                    } else {
                        $.each(seriesRows, (dIdx, dataValues) => {
                            arr.push(transportRowValue(dataValues));
                        });
                    }
                    dataArr.push(arr);
                }
            });
            // Group JSON to Array
            $.each(groupJSON, (dIdx, jsonObj) => {
                groupsArr.push(jsonObj);
            });
            // absolute value formatting (showAbsoluteValues) — the y unit suffix
            const absoluteFormatting = cfg.showAbsoluteValues
                ? (value) => withUnit(value, cfg.y.unit)
                : undefined;
            // custom tooltip — the row tooltip HTML arrives pre-sanitized (engine
            // gate) and is rendered as-is; the safe index mapping mirrors the legacy
            // ttContent (grouped tooltip, one entry per hovered series)
            let ttContent;
            if (ownTooltip) {
                ttContent = (d) => {
                    // the safe index mapping mirrors the legacy ttContent (grouped
                    // tooltip, one entry per hovered series)
                    const rows = [];
                    $.each(d, (i, pData) => {
                        const key = specialStr + decodeURIComponent(pData.id),
                            // live reference — see executeLink above
                            seriesObj = this._seriesData ? this._seriesData[key] : undefined;
                        // Skip if data is missing
                        if (!seriesObj || !seriesObj.length) { return; }
                        // Use a safe index inside the available data
                        const safeIndex = Math.min(pData.index, seriesObj.length - 1);
                        if (
                            seriesObj[safeIndex] &&
                            utils.isDefinedAndNotNull(seriesObj[safeIndex].tooltip) &&
                            utils.isDefinedAndNotNull(pData.value)
                        ) {
                            // the tooltip HTML is sanitized in the engine (gate) — render as-is
                            rows.push($("<div>").append(seriesObj[safeIndex].tooltip));
                        }
                    });
                    return this._tooltipHtml("bb-tooltip", rows);
                };
            }
            // the chart container selector — a unique id per element instance so
            // multiple charts on one page never collide (the container DOM itself
            // is only created on the rebuild path below)
            const chartContIDSel = "#" + this._uid + "-chart";
            // billboard.js 4.1.5 resolves a per-series type "gauge" passed through
            // data.types incorrectly (the arc collapses to a sliver when gauge.max
            // is set, falls back to donut-style rendering when it is null) — a
            // uniform per-series type is therefore also set as data.type, which
            // billboard resolves correctly; mixed-type charts keep the types map
            // alone (the types map overrides per series, same values)
            const seriesTypeValues = Object.keys(typesJSON)
                .map((dataKey) => typesJSON[dataKey])
                .filter((seriesType) => seriesType !== null && seriesType !== undefined);
            const uniformSeriesType = seriesTypeValues.length && seriesTypeValues.every((seriesType) => seriesType === seriesTypeValues[0])
                ? seriesTypeValues[0]
                : null;
            // the billboard config is built fresh per render, but the chart
            // INSTANCE is only rebuilt when the structure key changes (below)
            // treemap and funnel charts render as svg regardless of the
            // render-canvas preference: billboard draws treemap tiles/labels on
            // canvas, and canvas text cannot be reached by the CSS halo rules
            // (paint-order) used for the other arc-family types — a treemap has
            // few tiles, so svg costs nothing here; funnel is svg-only in
            // billboard anyway; canvas stays for the dense axis charts
            const forceSvgMode = uniformSeriesType === "treemap" || uniformSeriesType === "funnel";
            const bbData = {
                bindto: chartContIDSel,
                // render mode (billboard.js v4): canvas for high-density axis charts;
                // arc-family types (pie, donut, gauge, polar, radar) automatically fall back to svg
                render: {
                    mode: cfg.renderCanvas && !forceSvgMode ? "canvas" : "svg"
                },
                // use the APEX UT / Theme Roller palette (--u-color-N)
                // when available; otherwise billboard falls back to
                // the static .bb-color-pattern css (Iris defaults)
                ...(themeColorPattern && { color: { pattern: themeColorPattern } }),
                background: backJSON,
                title: {
                    text: chartTitle
                },
                size: {
                    height: contentHeight
                },
                data: {
                    x: xName,
                    xFormat: xAxisTimeFormat,
                    columns: dataArr,
                    // uniform per-series type also as data.type — billboard.js 4.1.5
                    // resolves data.types "gauge" incorrectly (see uniformSeriesType)
                    ...(uniformSeriesType ? { type: uniformSeriesType } : {}),
                    // the svg text pipeline is gated on a non-empty data.labels
                    // (canvas mode draws treemap labels through its own path) —
                    // treemap/funnel charts render as svg (forceSvgMode), so
                    // enable the gate here; treemap label content comes from
                    // billboard's treemapDataLabelFormat (id + percent,
                    // threshold-gated), funnel labels from its segment values
                    ...(forceSvgMode ? { labels: { centered: false } } : {}),
                    types: typesJSON,
                    groups: groupsArr,
                    colors: colorsJSON,
                    axes: axesJSON,
                    names: namesJSON,
                    onclick: (pData) => {
                        executeLink(pData);
                    }
                },
                pie: {
                    label: {
                        format: absoluteFormatting,
                        threshold: cfg.threshold
                    }
                },
                donut: {
                    label: {
                        format: absoluteFormatting,
                        threshold: cfg.threshold
                    }
                },
                line: {
                    step: {
                        type: cfg.line.step
                    }
                },
                gauge: {
                    label: {
                        format: absoluteFormatting,
                        threshold: cfg.threshold,
                        extents: (d) => {
                            return gaugeAxisLabels ? d : null;
                        }
                    },
                    fullCircle: cfg.gauge.fullCircle,
                    min: cfg.gauge.min,
                    max: cfg.gauge.max,
                    type: cfg.gauge.type,
                    width: cfg.gauge.width,
                    title: cfg.gauge.title !== null && cfg.gauge.title !== undefined ? String(cfg.gauge.title) : "",
                    arc: {
                        minWidth: cfg.gauge.arcMinWidth
                    }
                },
                radar: {
                    direction: {
                        clockwise: true
                    }
                },
                // the subchart's x tick text would be drawn below the reserved
                // chart height (outside the fixed-height bindto box, where the
                // element clips it), so switch it off whenever the subchart is
                // shown — the main chart's x axis carries the labels
                subchart: showSubChart
                    ? { show: true, axis: { x: { tick: { text: { show: false } } } } }
                    : { show: false },
                zoom: {
                    type: zoomType,
                    enabled: zoomEnabled,
                    rescale: cfg.zoom.rescale,
                    resetButton: { text: cfg.zoom.resetText }
                },
                transition: {
                    duration: cfg.transitionDuration
                },
                legend: {
                    show: cfg.legend.show,
                    position: cfg.legend.position
                },
                tooltip: {
                    show: cfg.tooltip.show,
                    grouped: cfg.tooltip.grouped,
                    contents: ttContent
                },
                grid: {
                    x: {
                        show: cfg.grid.x
                    },
                    y: {
                        show: cfg.grid.y
                    }
                },
                point: {
                    show: cfg.showDataPoints
                },
                axis: {
                    rotated: cfg.rotateAxis,
                    x: {
                        // undefined when neither item nor region config sets xShow —
                        // billboard applies its own default (legacy passed it through)
                        show: cfg.x.show,
                        label: {
                            text: cfg.x.label !== null && cfg.x.label !== undefined ? String(cfg.x.label) : "",
                            position: xAxisLabelPosition
                        },
                        type: cfg.x.type,
                        tick: {
                            culling: {
                                max: cfg.x.tick.maxNumber
                            },
                            autorotate: cfg.x.tick.autoRotate,
                            rotate: cfg.x.tick.rotation,
                            multiline: cfg.x.tick.multiline,
                            format: xTickFormat,
                            fit: cfg.x.tick.fit
                        },
                        height: cfg.x.axisHeight
                    },
                    y: {
                        label: {
                            text: cfg.y.label !== null && cfg.y.label !== undefined ? String(cfg.y.label) : "",
                            position: yAxisLabelPosition
                        },
                        // only set type when defined (log) — canvas mode warns on null type
                        ...(yType ? { type: yType } : {}),
                        max: cfg.y.max,
                        min: cfg.y.min,
                        tick: {
                            culling: {
                                max: cfg.y.tick.maxNumber
                            },
                            format: (d) => withUnit(d, cfg.y.unit)
                        }
                    },
                    y2: {
                        show: y2Show,
                        label: {
                            text: cfg.y2.label !== null && cfg.y2.label !== undefined ? String(cfg.y2.label) : "",
                            position: yAxisLabelPosition
                        },
                        // only set type when defined (log) — canvas mode warns on null type
                        ...(y2Type ? { type: y2Type } : {}),
                        max: cfg.y2.max,
                        min: cfg.y2.min,
                        tick: {
                            culling: {
                                max: cfg.y2.tick.maxNumber
                            },
                            format: (d) => withUnit(d, cfg.y2.unit)
                        }
                    }
                },
                padding: this._resolvePadding(cfg, rows, xCatObj, uniformSeriesType, y2Show, xAxisLabelPosition, yAxisLabelPosition)
            };
            // structure key — everything that determines the chart's SHAPE: the
            // full billboard config minus the column VALUES. JSON.stringify drops
            // the per-render closures (onclick, tooltip contents, tick formats),
            // so identical config + identical series identity produces an identical
            // key across refreshes — only the column values may change unnoticed
            const structureKey = JSON.stringify({
                ...bbData,
                data: { ...bbData.data, columns: undefined }
            });
            // data-only update: identical structure → billboard updates the values
            // in place via chart.load() (transition animation; zoom + view state
            // survive) instead of destroying the chart and rebuilding the DOM
            const structureChanged = this._structureKeyChanged(structureKey);
            if (this._chart !== null && !structureChanged) {
                utils.logInfo({
                    fct: "_renderBody",
                    msg: "chart structure unchanged — data updated in place via chart.load()",
                    uid: this._uid
                });
                this._chart.load({ columns: dataArr });
                return;
            }
            // structure changed (or first render) → full rebuild: destroy the
            // previous chart first — billboard keeps internal state + listeners
            // that must be released with the DOM — then wipe and rebuild
            this._destroyChart();
            // wipe the previous render — the CONTENT CONTAINER's children only;
            // the base class owns the container and the frame nodes around it
            this._wipeContent();
            // the chart container DOM — created only on the rebuild path
            this._chartCont$ = this.getRootDiv$(null, this._uid + "-chart");
            this._chart = bb.generate(bbData);
            // reset zoom on right click (legacy drawChart)
            if (zoomEnabled) {
                $(chartContIDSel).contextmenu((evt) => {
                    evt.preventDefault();
                    this._chart.unzoom();
                });
            }
        }

        // -------------------------------------------------------------------
        // time sort — sorts the value rows by their x time value (legacy
        // sortArrByTime); a parse failure must not break the render, so the
        // error is logged and the original order kept
        // -------------------------------------------------------------------
        _sortArrByTime(pArr, pFormat, d3JS) {
            const customSort = (pFirstValue, pSecondValue) => {
                const parseTime = d3JS.timeParse(pFormat),
                    fD = parseTime(pFirstValue.x),
                    sD = parseTime(pSecondValue.x);
                return new Date(fD).getTime() - new Date(sD).getTime();
            };
            try {
                return pArr.sort(customSort);
            } catch (e) {
                utils.logError({
                    fct: "_sortArrByTime",
                    msg: "Error while trying to sort JSON Array by Time Value",
                    err: e,
                    uid: this._uid
                });
            }
        }
    }

    customElements.define("rw-bida-item-chart", RwBidaItemChart);
})();
