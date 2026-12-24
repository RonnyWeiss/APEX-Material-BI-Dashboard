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
    const utils = window.RoWe.bida.utils;
    const d3JS = d3;
    // unit suffix helper — appends the unit only when one is defined (an undefined unit would concatenate as "undefined" / produce NaN)
    const withUnit = (pValue, pUnit) => utils.isDefinedAndNotNull(pUnit) ? pValue + pUnit : pValue;
    // standalone defaults — the canonical source for these options (the engine
    // carries no duplicate); the adapter passes the fully resolved options via
    // setConfig(), the internal DEFAULTS only fill what is missing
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
        // chart region bands (billboard RegionOptions list) — complex JSON, so
        // it travels the payload channel (setConfig), never an attribute; null =
        // unset (per-item itemConfig.regions -> region chartConf d3JSchart.regions)
        regions: null,
        // chart targets — the value transport per row (payload channel): a row
        // may carry `target` (number) and `targetColor` (string); the config
        // channel (per-item itemConfig.target -> region chartConf
        // d3JSchart.target) sets a chart-level target: a number draws ONE
        // horizontal line across the plot (+ optional targetLabel), an array of
        // numbers sets a target per category (index-aligned to the x categories).
        // Row-level targets win per category; the chart-level target fills the
        // categories a row does not cover (chart-level applies to the first
        // series only). null = unset everywhere — no target is drawn
        target: null,
        // target line/tick color — plain color only (no status sugar); null
        // resolves the theme's status danger color at runtime (targets are
        // threshold/reference statements — the danger red makes them stand out
        // against the palette-colored series; SVG stroke can take a var() but
        // resolving keeps the value concrete and testable)
        targetColor: null,
        // label text for the single-line target shape (config channel only) —
        // drawn at the right end of the line, above it; null = no label
        targetLabel: null,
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
    // chart types whose x information billboard draws horizontally (bullet's
    // numeric scale rows), inside the plot area (heatmap's category labels) or
    // not at all (sankey hides the x axis) — reserving the rotated-x-tick band
    // for them would leave an empty bottom band inside the chart box
    const NO_X_TICK_BAND_TYPES = ["bullet", "heatmap", "sankey"];
    // chart types whose left side hosts no y tick labels billboard reserves
    // space for — billboard draws no y axis for them in any render mode
    // (bullet rows are identified by color + legend, sankey by node labels
    // inside the plot, the heatmap's y category labels ride at the plot's left
    // edge instead of reserving a band), so the left side gets the standard
    // margin instead of a label-width reservation (no empty band)
    const NO_Y_AXIS_TYPES = ["bullet", "heatmap", "sankey"];
    // chart types billboard 4.2 draws no subchart for (the subchart option is
    // silently ineffective on them) — the engine clamps zoomType "subchart" to
    // off for these so no reserved-but-empty subchart region stays in the box
    const NO_SUBCHART_TYPES = ["boxplot", "bullet", "heatmap", "sankey"];
    // chart types billboard 4.2 offers NO zoom for: the zoom config is silently
    // ineffective on them (or leaves a dead zoom-reset affordance in the box) —
    // the engine forces zoom off for these whatever the config says. Verified
    // in-browser per type: billboard only initializes the zoom machinery for
    // axis charts (state.hasAxis) — the arc family has no axis at all, and
    // bullet/heatmap/sankey carry hasAxis=false too (bullet's x scale is not
    // an axis chart's), so their zoom config is dead weight
    const NO_ZOOM_TYPES = ["bullet", "heatmap", "sankey"];
    // chart target overlay support: the marker drawing anchors on the category
    // x geometry — per-bar tick width comes from the .bb-bar bbox when the type
    // carries bar nodes, otherwise from the category band width (scale.x spacing)
    // — so only chart types whose x is a category axis with that geometry carry
    // targets (bar/line/spline/step/area family + scatter/candlestick/boxplot;
    // bullet/heatmap/sankey have no usable per-category anchor, arc/treemap/
    // funnel have no category axis at all)
    const TARGET_SUPPORTED_TYPES = ["bar", "line", "spline", "step", "area", "area-spline", "area-step", "area-line-range", "area-spline-range", "area-step-range", "scatter", "candlestick", "boxplot"];
    // target marker geometry — the tick overhang beyond the bar edge (px, the
    // fixed overhang that makes the per-category ticks read as bold dashes) and
    // the marker stroke width (px); both shapes share the stroke so the line and
    // the ticks stay visually one family
    const TARGET_TICK_OVERHANG = 6,
        TARGET_MARKER_STROKE = 3;
    // the value transport for one row — what ends up as the billboard column
    // value: the classic y (or {y, z}, z = bubble radius, legal even when 0),
    // plus the ranged shapes that billboard's getRangedData reads BY KEY:
    // candlestick rows carry {open, high, low, close}, area-range rows carry
    // {high, mid, low}, boxplot cells the quintiles as boxValues-prefixed flat
    // row keys (boxValuesMin … boxValuesMax) — all of them flat row keys the
    // engine assembles per row (one consistent contract: no nested JSON in a row)
    const transportRowValue = (pRow) => {
        if (!pRow) {
            return null;
        }
        if (utils.isDefinedAndNotNull(pRow.boxValuesMin) && utils.isDefinedAndNotNull(pRow.boxValuesP25) && utils.isDefinedAndNotNull(pRow.boxValuesMedian) && utils.isDefinedAndNotNull(pRow.boxValuesP75) && utils.isDefinedAndNotNull(pRow.boxValuesP95) && utils.isDefinedAndNotNull(pRow.boxValuesMax)) {
            return {
                min: pRow.boxValuesMin,
                p25: pRow.boxValuesP25,
                median: pRow.boxValuesMedian,
                p75: pRow.boxValuesP75,
                p95: pRow.boxValuesP95,
                max: pRow.boxValuesMax
            };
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
            // chart target overlay — the draw context of the CURRENT render
            // (null = no target is drawn); the billboard $redraw plugin hook
            // reads this live (never a render-local capture), so an in-place
            // chart.load() data update re-draws the overlay without a rebuild;
            // the warn flag keeps the out-of-scope-targets message at ONE per
            // element (same pattern as the subchart clamp)
            this._targetDrawCtx = null;
            this._targetScopeWarned = false;
            this._targetDrawPending = false;
            // one-shot warn flag for the subchart clamp (same pattern as _targetScopeWarned)
            this._subchartClampWarned = false;
            // region label shield timer (temporary billboard-bug workaround —
            // see _scheduleRegionLabelShield); registry-managed, cleared on disconnect
            this._regionLabelShieldTimer = null;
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
            this._targetDrawCtx = null;
            this._targetScopeWarned = false;
            this._targetDrawPending = false;
            this._subchartClampWarned = false;
            this._clearTimeout(this._regionLabelShieldTimer);
            this._regionLabelShieldTimer = null;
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
            // left — the widest y tick label (value-range extremes + unit suffix);
            // the types without a y axis gate this side below (NO_Y_AXIS_TYPES)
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
                // types without a y axis host nothing on the left — the standard
                // margin replaces the label-width reservation (no empty band)
                if (NO_Y_AXIS_TYPES.indexOf(pUniformType) >= 0) {
                    padding.left = standardMargin;
                } else {
                    padding.left = quantize(maxYWidth + PADDING_QUANT) + standardMargin;
                }
            }
            if (autoSides.bottom) {
                // types without a rotated-x-tick band (billboard draws their x
                // information horizontally, inside the plot, or not at all) and
                // charts with a hidden x axis get the standard inset — the
                // rotated extent would reserve an empty band inside the box
                if (NO_X_TICK_BAND_TYPES.indexOf(pUniformType) >= 0 || pCfg.x.show === false) {
                    padding.bottom = PADDING_STANDARD_INSET;
                } else {
                    const rotExtent = maxXWidth * Math.sin(theta) + lineHeight * Math.cos(theta);
                    padding.bottom = quantize(rotExtent + (pCfg.x.tick.multiline ? lineHeight : 0));
                }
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
            // top — no tick labels live there; the standard inset is the fallback.
            // Rotate mode moves the y2 axis to the TOP (billboard's axis position
            // map: top: isRotated ? "y2" : null) — its tick labels need the band,
            // the mirror of the right-side y2 reservation in the normal
            // orientation; without it the y2 ticks clip against the svg edge
            if (autoSides.top) {
                padding.top = PADDING_STANDARD_INSET + (pCfg.rotateAxis && pY2Show ? quantize(lineHeight) : 0);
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

        // regions normalization — billboard's RegionOptions ({axis, start, end,
        // class, opacity, label}) carries NO color option: per-region color can
        // only arrive as a CSS class, and canvas mode paints one theme fill and
        // ignores classes entirely (pixels, no CSS) — so the engine maps the
        // status keyword to an engine class (.bida-chart-region--*,
        // css/items/charts.css), merges a user-supplied class, and _renderBody
        // forces svg mode whenever a region list is configured. Malformed
        // entries are dropped shape-guarded like every other payload channel.
        //
        // billboard 4.2.1 boundary quirk: on a category x axis, start/end given
        // as CATEGORY NAMES resolve through axis_x_categories.indexOf and come
        // out wrong (offset/step math misfires), while numeric category indices
        // measure correctly — so string boundaries that match a category are
        // converted to their index here (the reliable path, verified in-browser);
        // unknown strings and non-category axes pass through untouched.
        _normalizeRegions(pRegions, pCategories) {
            if (!pRegions || !Array.isArray(pRegions)) {
                return [];
            }
            const statuses = ["warning", "danger", "info", "success"];
            const toBoundary = (pValue) => {
                if (typeof pValue === "string" && pCategories && pCategories.indexOf(pValue) >= 0) {
                    return pCategories.indexOf(pValue);
                }
                return pValue;
            };
            const out = [];
            pRegions.forEach((pRegion) => {
                if (!pRegion || typeof pRegion !== "object") {
                    return;
                }
                const region = {};
                if (pRegion.start !== undefined && pRegion.start !== null) {
                    region.start = toBoundary(pRegion.start);
                }
                if (pRegion.end !== undefined && pRegion.end !== null) {
                    region.end = toBoundary(pRegion.end);
                }
                if (pRegion.axis !== undefined && pRegion.axis !== null) {
                    region.axis = pRegion.axis;
                }
                if (pRegion.opacity !== undefined && pRegion.opacity !== null) {
                    region.opacity = pRegion.opacity;
                }
                if (pRegion.label !== undefined && pRegion.label !== null) {
                    region.label = pRegion.label;
                    // center the label inside its band by default (26.12.23):
                    // billboard anchors a region label at the band's LEFT edge,
                    // which collides with the y-axis title on the first band —
                    // label.center "x" centers it horizontally (billboard's own
                    // offset math). The engine only fills the gap: an explicit
                    // center (or x/y offset) from the app wins untouched.
                    // Shallow copy — never mutate the app's config object
                    if (typeof region.label === "object" && region.label !== null && region.label.text !== undefined && region.label.center === undefined) {
                        region.label = Object.assign({}, region.label, { center: "x" });
                    }
                }
                const classes = [];
                if (typeof pRegion.status === "string" && statuses.indexOf(pRegion.status.toLowerCase()) >= 0) {
                    classes.push("bida-chart-region--" + pRegion.status.toLowerCase());
                }
                if (typeof pRegion.class === "string" && pRegion.class !== "") {
                    classes.push(pRegion.class);
                }
                if (classes.length) {
                    region.class = classes.join(" ");
                }
                out.push(region);
            });
            return out;
        }

        // -------------------------------------------------------------------
        // chart target resolution — the two transport channels merge into ONE
        // value per x category: the config channel (cfg.target: a number draws
        // a single horizontal line, an array sets one target per category,
        // index-aligned to the x categories) and the data-borne channel (a row
        // may carry `target`/`targetColor`). Data wins per category (first row
        // in row order wins), the config channel fills the rest. Scope gate:
        // category x + supported chart types only — an out-of-scope target logs
        // ONE warn per element (same pattern as the subchart clamp) and is
        // ignored. Returns null when nothing is drawn, else the draw context
        // that _drawTargetOverlay consumes from the $redraw plugin hook.
        // -------------------------------------------------------------------
        _resolveTargetContext(pCfg, pRows, pxCatObj, pAxesJSON, pTypesJSON) {
            const cfgTarget = pCfg.target,
                cfgIsArray = Array.isArray(cfgTarget),
                cfgNumberActive = typeof cfgTarget === "number" && isFinite(cfgTarget),
                cfgArrayActive = cfgIsArray && cfgTarget.length > 0;
            // data-borne activation — any row carrying a numeric target
            let dataTargetActive = false;
            if (Array.isArray(pRows)) {
                for (let i = 0; i < pRows.length; i++) {
                    if (typeof pRows[i].target === "number" && isFinite(pRows[i].target)) {
                        dataTargetActive = true;
                        break;
                    }
                }
            }
            if (!cfgNumberActive && !cfgArrayActive && !dataTargetActive) {
                return null;
            }
            // scope gate — targets anchor on the category-x geometry: a category
            // axis + a chart type that carries it (TARGET_SUPPORTED_TYPES).
            // Everything else gets the one-warn-per-element message.
            const typeValues = Object.keys(pTypesJSON)
                .map((pKey) => pTypesJSON[pKey])
                .filter((pSeriesType) => pSeriesType !== null && pSeriesType !== undefined);
            const scopeOk = pCfg.x.type === "category" && typeValues.every((pSeriesType) => TARGET_SUPPORTED_TYPES.indexOf(pSeriesType) >= 0);
            if (!scopeOk) {
                if (!this._targetScopeWarned) {
                    this._targetScopeWarned = true;
                    utils.logWarn({
                        fct: "_resolveTargetContext",
                        msg: "Chart target ignored — targets need a category x axis and a supported chart type (" + TARGET_SUPPORTED_TYPES.join(", ") + ")",
                        uid: this._uid
                    });
                }
                return null;
            }
            // per-category resolution — value, value axis and color
            const catKeys = pxCatObj ? Object.keys(pxCatObj) : [],
                catIndex = {};
            catKeys.forEach((pKey, pIdx) => {
                catIndex[pKey] = pIdx;
            });
            const values = new Array(catKeys.length).fill(null),
                axisIds = new Array(catKeys.length).fill(null),
                colors = new Array(catKeys.length).fill(null);
            // the config channel's value axis: the FIRST series' axis (a
            // chart-level target is a chart-level statement; per-row yAxis
            // rides the data channel)
            const axesKeys = pAxesJSON ? Object.keys(pAxesJSON) : [],
                configAxisId = axesKeys.length ? (pAxesJSON[axesKeys[0]] || "y") : "y",
                configColor = typeof pCfg.targetColor === "string" && pCfg.targetColor !== "" ? pCfg.targetColor : null;
            // 1) data channel wins per category — first row in row order wins;
            // the lookup key carries the groupObjectArray \u200b prefix (its
            // numeric-sort workaround) — specialStr + row.x rebuilds it
            if (Array.isArray(pRows)) {
                for (let i = 0; i < pRows.length; i++) {
                    const row = pRows[i];
                    if (typeof row.target === "number" && isFinite(row.target)) {
                        const catIdx = catIndex[specialStr + row.x];
                        if (catIdx !== undefined && values[catIdx] === null) {
                            values[catIdx] = row.target;
                            axisIds[catIdx] = row.yAxis === "y2" ? "y2" : "y";
                            colors[catIdx] = typeof row.targetColor === "string" && row.targetColor !== "" ? row.targetColor : configColor;
                        }
                    }
                }
            }
            // 2) config channel fills the categories the data does not cover
            if (cfgIsArray) {
                for (let i = 0; i < values.length && i < cfgTarget.length; i++) {
                    if (values[i] === null && typeof cfgTarget[i] === "number" && isFinite(cfgTarget[i])) {
                        values[i] = cfgTarget[i];
                        axisIds[i] = configAxisId;
                        colors[i] = configColor;
                    }
                }
            } else if (cfgNumberActive) {
                for (let i = 0; i < values.length; i++) {
                    if (values[i] === null) {
                        values[i] = cfgTarget;
                        axisIds[i] = configAxisId;
                        colors[i] = configColor;
                    }
                }
            }
            // shape — the config channel decides: a number draws ONE line, an
            // array draws per-category ticks; data-borne targets upgrade a
            // number config to ticks (data wins)
            const shape = cfgIsArray || dataTargetActive ? "ticks" : "line";
            // the label is drawn for the single-line shape only (config channel)
            const label = shape === "line" && typeof pCfg.targetLabel === "string" && pCfg.targetLabel !== "" ? pCfg.targetLabel : null;
            return {
                shape: shape,
                values: values,
                axisIds: axisIds,
                colors: colors,
                label: label
            };
        }

        // -------------------------------------------------------------------
        // target overlay draw scheduling — billboard's $redraw plugin hook fires
        // SYNCHRONOUSLY inside bb.generate (before the element's
        // this._chart assignment lands), so the first frame's draw defers
        // one microtask; the pending flag coalesces the bursts (resize
        // fires $redraw per frame) into ONE draw per tick
        // -------------------------------------------------------------------
        _scheduleTargetDraw() {
            if (this._targetDrawPending) {
                return;
            }
            this._targetDrawPending = true;
            Promise.resolve().then(() => {
                this._targetDrawPending = false;
                this._drawTargetOverlay();
            });
        }

        // -------------------------------------------------------------------
        // Region label shield — TEMPORARY workaround for a billboard.js bug,
        // removable once upstream fixes it (see the AGENTS.md gotcha): billboard
        // 4.2.1 redrawRegion() centers region labels by reading the region rect's
        // width attribute inside the label's attr function, which runs at
        // TRANSITION START — on a transitioned redraw (drag/wheel zoom) the rect
        // width is still the pre-transition value, so the label transform bakes in
        // the stale width and stays off by half the width delta after the
        // transition settles (and after a zoom reset). The shield re-runs the
        // region redraw SYNCHRONOUSLY once the transition settles, so the labels
        // pick up the final rect geometry. Removal condition: a billboard.js
        // release that fixes the redrawRegion centering read — then delete this
        // method, its call in the $redraw hook and the plugin-gate extension.
        // -------------------------------------------------------------------
        _scheduleRegionLabelShield(pDuration) {
            if (this._regionLabelShieldTimer !== null) {
                this._clearTimeout(this._regionLabelShieldTimer);
                this._regionLabelShieldTimer = null;
            }
            if (!pDuration) {
                return; // synchronous redraw path — no stale attribute read possible
            }
            this._regionLabelShieldTimer = this._setTimeout(() => {
                this._regionLabelShieldTimer = null;
                const internal = this._chart ? this._chart.internal : null;
                if (internal && typeof internal.redrawRegion === "function") {
                    internal.redrawRegion(false);
                }
            }, pDuration + 50);
        }

        // -------------------------------------------------------------------
        // target overlay drawing — runs from the billboard $redraw plugin hook,
        // which fires inside EVERY redraw (first render, chart.load()
        // data update, zoom, resize), so the overlay always matches the
        // current geometry. The markers are plain SVG nodes appended into the
        // chart's main group — the translated coordinate system the scales map
        // into (scale.x(i) = the category band center, scale.y(v) = the value
        // position) — and the previous frame's markers are removed first, so
        // every draw is idempotent.
        // -------------------------------------------------------------------
        _drawTargetOverlay() {
            const ctx = this._targetDrawCtx;
            if (!ctx || !this._chart) {
                return;
            }
            const internals = this._chart.internal,
                elStore = internals ? internals.$el : null,
                svgSel = elStore ? elStore.svg : null,
                mainSel = elStore ? elStore.main : null;
            if (!svgSel || !mainSel) {
                return;
            }
            // the overlay group inside the main group — painted above the chart
            // content; created once per svg (the rebuild path produces a fresh
            // one, so no stale nodes can survive a structure change)
            let targetG = mainSel.select("g.bida-chart-targets");
            if (targetG.empty()) {
                targetG = mainSel.append("g").attr("class", "bida-chart-targets");
            }
            // every draw replaces the previous frame's markers (idempotent)
            targetG.selectAll("*").remove();
            // value -> px on the category's value axis (data rows may ride y2;
            // config values map on the first series' axis)
            const valueScale = (pAxisId, pValue) => {
                const scale = (pAxisId === "y2" && internals.scale.y2) ? internals.scale.y2 : internals.scale.y;
                return scale ? scale(pValue) : NaN;
            };
            // theme fallback for unset colors — the status danger token,
            // resolved per draw so a Theme Roller swap lands on the next render.
            // Resolved colors go in as INLINE STYLE (not presentation attribute):
            // author CSS rules scoped at .bb override presentation attributes
            // (the stroke/fill rules in css/items/charts.css), inline style
            // beats those back
            let themeFallback = null;
            const colorFor = (pIdx) => {
                if (ctx.colors[pIdx]) {
                    return ctx.colors[pIdx];
                }
                if (themeFallback === null) {
                    const rootStyle = document.documentElement ? window.getComputedStyle(document.documentElement) : null,
                        tokenValue = rootStyle ? rootStyle.getPropertyValue("--ut-status-danger").trim() : "";
                    themeFallback = tokenValue || "#b71c1c";
                }
                return themeFallback;
            };
            if (ctx.shape === "line") {
                // single-line shape — ONE horizontal line across the plot area
                // plus the optional label at the right end, above the line
                const value = ctx.values.find((pValue) => pValue !== null);
                if (value === undefined) {
                    return;
                }
                const yPx = valueScale(ctx.axisIds[0], value);
                if (!isFinite(yPx)) {
                    return;
                }
                const xRange = typeof internals.scale.x.range === "function" ? internals.scale.x.range() : null,
                    plotWidth = xRange ? xRange[1] - xRange[0] : 0,
                    color = colorFor(0);
                targetG.append("line")
                    .attr("class", "bida-chart-target-marker")
                    .attr("x1", 0)
                    .attr("x2", plotWidth)
                    .attr("y1", yPx)
                    .attr("y2", yPx)
                    .style("stroke", color)
                    .attr("stroke-width", TARGET_MARKER_STROKE);
                if (ctx.label !== null) {
                    const font = resolvedTickFont();
                    targetG.append("text")
                        .attr("class", "bida-chart-target-label")
                        .attr("x", plotWidth)
                        .attr("y", yPx - 4)
                        .attr("text-anchor", "end")
                        .style("fill", color)
                        .attr("font-family", font.family)
                        .attr("font-size", font.size)
                        .text(ctx.label);
                }
                return;
            }
            // ticks shape — one tick per category that carries a value,
            // centered on the category band (scale.x(i) = the band center);
            // the bar width + 2x overhang needs at least one .bb-bar node
            // (bar-family types), the rest falls back to the band width
            const xScale = internals.scale.x,
                xRange = typeof xScale.range === "function" ? xScale.range() : null,
                plotWidth = xRange ? xRange[1] - xRange[0] : 0;
            // bar width — the first bar node in the MAIN group (the subchart
            // bars live in the sibling g.bb-subchart, so the main scope
            // excludes them); all bars of a series share the width
            let barWidth = null;
            const firstBarSel = mainSel.select(".bb-bar");
            if (!firstBarSel.empty()) {
                barWidth = firstBarSel.node().getBBox().width;
            }
            // band width = the distance between adjacent band centers (a single
            // category spans the whole plot width)
            const bandWidth = ctx.values.length >= 2 ? Math.abs(xScale(1) - xScale(0)) : plotWidth;
            for (let i = 0; i < ctx.values.length; i++) {
                const value = ctx.values[i];
                if (value === null) {
                    continue;
                }
                const yPx = valueScale(ctx.axisIds[i], value),
                    centerX = xScale(i);
                if (!isFinite(yPx) || !isFinite(centerX)) {
                    continue;
                }
                const tickWidth = barWidth !== null ? barWidth + 2 * TARGET_TICK_OVERHANG : bandWidth;
                targetG.append("line")
                    .attr("class", "bida-chart-target-marker")
                    .attr("x1", centerX - tickWidth / 2)
                    .attr("x2", centerX + tickWidth / 2)
                    .attr("y1", yPx)
                    .attr("y2", yPx)
                    .style("stroke", colorFor(i))
                    .attr("stroke-width", TARGET_MARKER_STROKE);
            }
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
            // region bands: status keyword -> engine class, user class merged,
            // malformed entries dropped (the list forces svg mode below);
            // category-name boundaries are converted to category indices for
            // the billboard 4.2.1 quirk (see _normalizeRegions)
            const regions = this._normalizeRegions(
                cfg.regions,
                cfg.x.type === "category" ? Object.keys(utils.groupObjectArray(rows, "x")) : null
            );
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
            // billboard 4.2 draws no subchart for the NO_SUBCHART_TYPES whatever
            // the option says — clamp zoomType "subchart" to off for them so no
            // reserved-but-empty subchart region can stay in the box, and tell
            // the app author once why their zoomType config had no effect
            if (showSubChart && NO_SUBCHART_TYPES.indexOf(uniformSeriesType) >= 0) {
                showSubChart = false;
                if (!this._subchartClampWarned) {
                    this._subchartClampWarned = true;
                    utils.logWarn({
                        fct: "_renderBody",
                        msg: "Chart type \"" + uniformSeriesType + "\" has no subchart support in billboard 4.2 — zoomType \"subchart\" clamped to off",
                        uid: this._uid
                    });
                }
            }
            // billboard 4.2 offers NO zoom for the NO_ZOOM_TYPES (no rescalable
            // x axis / no axis at all) — force zoom off whatever the config
            // says (a zoom config on them would be dead weight, or worse a dead
            // affordance in the box)
            if (NO_ZOOM_TYPES.indexOf(uniformSeriesType) >= 0 && (zoomEnabled || showSubChart)) {
                zoomEnabled = false;
                showSubChart = false;
            }
            // chart targets — scope gate + per-category resolution (data-borne
            // row targets win over the config channel); an active target forces
            // svg mode: the overlay draws DOM nodes and canvas has none — the
            // same trade-off the region bands already make
            const targetCtx = this._resolveTargetContext(cfg, rows, xCatObj, axesJSON, typesJSON);
            this._targetDrawCtx = targetCtx;
            // the billboard config is built fresh per render, but the chart
            // INSTANCE is only rebuilt when the structure key changes (below)
            // treemap and funnel charts render as svg regardless of the
            // render-canvas preference: billboard draws treemap tiles/labels on
            // canvas, and canvas text cannot be reached by the CSS halo rules
            // (paint-order) used for the other arc-family types — a treemap has
            // few tiles, so svg costs nothing here; funnel is svg-only in
            // billboard anyway; canvas stays for the dense axis charts.
            // Regions force svg the same way: canvas paints one theme fill for
            // all regions and ignores region.class (pixels, no CSS), so the
            // per-region status classes (.bida-chart-region--*) only paint in svg
            const forceSvgMode = uniformSeriesType === "treemap" || uniformSeriesType === "funnel" || regions.length > 0 || targetCtx !== null;
            const bbData = {
                bindto: chartContIDSel,
                // render mode (billboard.js v4): canvas for high-density axis charts;
                // arc-family types (pie, donut, gauge, polar, radar) automatically fall back to svg
                render: {
                    mode: cfg.renderCanvas && !forceSvgMode ? "canvas" : "svg"
                },
                // region bands (background ranges behind the plot) — the list is
                // only passed when configured; classes carry the status colors
                ...(regions.length ? { regions: regions } : {}),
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
                    // threshold-gated), funnel labels from its segment values.
                    // While a target is active the data labels are hidden
                    // entirely (labels: false): the target marker (line/tick)
                    // sits right on the bar tops, where the value labels would
                    // collide with it — the marker alone carries the statement
                    ...(targetCtx !== null ? { labels: false } : (forceSvgMode ? { labels: { centered: false } } : {})),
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
                    position: cfg.legend.position,
                    // ONE tile shape for both render modes: svg draws a <circle>
                    // per item, canvas the circle-class span (billboard.css gives
                    // it border-radius: 50%). The billboard default "rectangle"
                    // renders the two modes differently — svg tiles are
                    // round-capped dash-1-20 lines (a dot), canvas tiles plain
                    // squares — which made the legend look mode-dependent
                    item: {
                        tile: {
                            type: "circle"
                        }
                    }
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
                            // culling only when a max is actually configured —
                            // passing { max: null } ENABLES billboard's svg-mode
                            // tick culling with a null max, and its setCulling()
                            // reads culling_max without a fallback (tickSize/i <
                            // null is never true) -> interval = tickSize -> every
                            // tick text but the first gets display:none
                            ...(cfg.x.tick.maxNumber != null ? { culling: { max: cfg.x.tick.maxNumber } } : {}),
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
                            // same null-max trap as the x axis above: { max: null }
                            // would enable svg-mode y tick culling with a null
                            // max and hide every y tick text but the first
                            ...(cfg.y.tick.maxNumber != null ? { culling: { max: cfg.y.tick.maxNumber } } : {}),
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
                            // same null-max trap as the y axis above
                            ...(cfg.y2.tick.maxNumber != null ? { culling: { max: cfg.y2.tick.maxNumber } } : {}),
                            format: (d) => withUnit(d, cfg.y2.unit)
                        }
                    }
                },
                padding: this._resolvePadding(cfg, rows, xCatObj, uniformSeriesType, y2Show, xAxisLabelPosition, yAxisLabelPosition),
                // target overlay trigger — the billboard $redraw plugin hook
                // fires SYNCHRONOUSLY inside every redraw (first render,
                // chart.load(), zoom, resize), unlike the onrendered config
                // hook, which redraw.ts skips while a transition is running
                // (zoom lands exactly in that gap); callPluginHook invokes
                // v[phase] UNCONDITIONALLY for every lifecycle phase, so the
                // plugin implements all five as noops except $redraw; the
                // object is created FRESH per render because callPluginHook
                // stamps $$ (a circular reference) onto plugins during
                // $beforeInit — a shared object would blow up the
                // structure-key stringify
                // the shield hook must run on region charts WITHOUT targets too
                // (the billboard bug is region-only), so the gate opens for both
                ...((targetCtx !== null || regions.length > 0) ? { plugins: [{
                    $beforeInit: () => {},
                    $afterInit: () => {},
                    $init: () => {},
                    $willDestroy: () => {},
                    $redraw: () => { this._scheduleTargetDraw(); this._scheduleRegionLabelShield(cfg.transitionDuration); }
                }] } : {})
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
