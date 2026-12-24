// js/items/clock.js — <rw-bida-item-clock>: the analog clock item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (tab visibility, resize,
// timers, attribute coalescing, debug/error hooks, shared utils) are inherited
// from window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Options arrive as reactive attributes: the dashboard core (js/script.js,
// drawClock adapter) merges itemConfig -> region configJSON -> defaults and
// sets the attributes; anyone can setAttribute at runtime (APEX dynamic
// action, console) and the clock re-renders. The internal DEFAULTS below are
// the canonical defaults, so the element also works standalone:
//
//   <rw-bida-item-clock item-height="400" shadows="true" circle-width="5" ...></rw-bida-item-clock>
//
// Attribute schema (kebab-case):
//   item-height, start-date, label, label-2, date-format,
//   shadows, second-label,
//   circle-width, circle-color, circle-fill-color,
//   hands-cover-size, hand-cover-fill-color, hand-cover-stroke-color,
//   hand-color (common fallback), hour-hand-color, minute-hand-color, second-hand-color,
//   second-tick-color, hour-tick-color, hour-label-color, second-label-color,
//   label-color, label-color-2
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js
//
// HTML-bearing fields (the inherited frame attributes) are sanitized through the
// engine's escape/sanitize gate (escapeOrSanitizeHTML) BEFORE they reach the
// element — the element renders the given HTML as-is and stays host-agnostic.
// Link targets arriving as plain attributes/arguments go through the shared
// safe-link gate (RoWe.bida.utils.safeLinkUrl / linkAnchor$).

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-clock")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-clock requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // cutString, logError, formatDate, getLanguage, ... (js/base.js)
    const utils = window.RoWe.bida.utils;
    // window.d3 (not bare d3): a missing d3 then fails in the _renderBody
    // guard with a clear message instead of a load-time ReferenceError
    const d3JS = window.d3;

    // internal defaults — the canonical source for the clock options;
    // only used when an attribute is absent (standalone use)
    const DEFAULTS = {
        itemHeight: 400,
        shadows: true,
        label: {
            labelColor: null,
            labelColor2: null
        },
        hour: {
            labelColor: null,
            tickColor: null
        },
        second: {
            label: false,
            labelColor: null,
            tickColor: "transparent"
        },
        hands: {
            color: null,
            hourColor: null,
            minuteColor: null,
            secondColor: null,
            coverFillColor: null,
            coverStrokeColor: "transparent",
            coverSize: 1
        },
        circle: {
            color: null,
            width: 5,
            fillColor: null
        }
    };
    const RADIANS = 0.0174532925,
          SECOND_HAND_BALANCE = 30,
          SECOND_TICK_LENGTH = -10;

    class RwBidaItemClock extends BidaItemBase {
        static get observedAttributes() {
            return [
                ...super.observedAttributes,
                "item-height", "start-date", "label", "label-2", "date-format",
                "shadows", "second-label",
                "circle-width", "circle-color", "circle-fill-color",
                "hands-cover-size", "hand-cover-fill-color", "hand-cover-stroke-color",
                "hand-color", "hour-hand-color", "minute-hand-color", "second-hand-color",
                "second-tick-color", "hour-tick-color", "hour-label-color", "second-label-color",
                "label-color", "label-color-2"
            ];
        }

        constructor() {
            super();
            // clock-specific state — the central lifecycle (base.js) clears timers,
            // visibility and resize observation on disconnect and calls _teardown()
            this._timer = null;
            this._svg = null;
            this._clockElements = null;
            this._hands = null;
            this._handData = null;
            this._time = new Date();
            this._diff = 0;
        }

        // -------------------------------------------------------------------
        // lifecycle hooks (base class calls these from connected/disconnectedCallback)
        // -------------------------------------------------------------------
        _teardown() {
            this._stopTicking();
            this._svg = null;
            this._clockElements = null;
            this._hands = null;
            this._handData = null;
            this._time = new Date();
            this._diff = 0;
        }

        _pause() {
            this._stopTicking();
        }

        _resume() {
            this._startTicking();
        }

        // -------------------------------------------------------------------
        // ticking — tracked by the base timer registry, cleared on disconnect;
        // the visibilitychange listener is central in base.js and calls
        // _pause/_resume when the tab is hidden/shown
        // -------------------------------------------------------------------
        _stopTicking() {
            if (this._timer !== null) {
                this._clearInterval(this._timer);
                this._timer = null;
            }
        }

        _startTicking() {
            this._stopTicking();
            this._timer = this._setInterval(() => {
                if (!this.isConnected) {
                    this._stopTicking();
                } else {
                    this._updateTime();
                    this._moveHands();
                }
            }, 1000);
        }

        _updateTime() {
            this._time = new Date();
            this._time.setMilliseconds(this._time.getMilliseconds() + this._diff);
            if (this._handData) {
                this._handData[0].value = (this._time.getHours() % 12) + this._time.getMinutes() / 60;
                this._handData[1].value = this._time.getMinutes();
                this._handData[2].value = this._time.getSeconds();
            }
        }

        _moveHands() {
            if (this._hands && this._handData) {
                this._hands
                    .selectAll("line")
                    .data(this._handData)
                    .attr("transform", (d) => {
                        return "rotate(" + d.scale(d.value) + ")";
                    });
            }
            if (this._clockElements) {
                const label = this._attrStr("label");
                if (utils.isDefinedAndNotNull(label)) {
                    this._clockElements.selectAll(".bida-clock-label").text(this._formatLabel(label));
                }
                const label2 = this._attrStr("label-2");
                if (utils.isDefinedAndNotNull(label2)) {
                    this._clockElements.selectAll(".bida-clock-label2").text(this._formatLabel(label2));
                }
            }
        }

        // replaces #date#/#time# tokens in the label
        _formatLabel(pLabel) {
            let str = "";
            if (utils.isDefinedAndNotNull(pLabel)) {
                const lang = utils.getLanguage();
                str = pLabel.replace("#date#", utils.formatDate(this._time, this._attrStr("date-format")));
                str = str.replace("#time#", this._time.toLocaleTimeString(lang));
                str = utils.cutString(str, 15);
            }
            return str;
        }

        // per-hand color: per-hand attribute, else common hand-color, else default
        _handColor(pType) {
            const perHand = this._attrStr(pType + "-hand-color");
            if (utils.isDefinedAndNotNull(perHand)) {
                return perHand;
            }
            const common = this._attrStr("hand-color");
            if (utils.isDefinedAndNotNull(common)) {
                return common;
            }
            const defPerHand = DEFAULTS.hands[pType + "Color"];
            return utils.isDefinedAndNotNull(defPerHand) ? defPerHand : DEFAULTS.hands.color;
        }

        // -------------------------------------------------------------------
        // render — geometry is recomputed per render, the DOM structure is
        // built once per element instance; the content lives in the base
        // class's content container (this._contentContainer)
        // -------------------------------------------------------------------
        _renderBody() {
            if (!d3JS || typeof d3JS.scaleLinear !== "function") {
                throw new Error("d3 is not loaded — <rw-bida-item-clock> requires d3");
            }
            // fresh clock time per render
            this._time = new Date();
            const svgID = this._uid + "-clock",
                shadowID = this._uid + "-shadow",
                clockHandsID = this._uid + "-clockhands",
                contentHeightAttr = this._contentHeight,
                contentHeight = contentHeightAttr !== null ? contentHeightAttr : DEFAULTS.itemHeight,
                secondLabel = this._attrBool("second-label", DEFAULTS.second.label),
                circleWidth = this._attrNum("circle-width", DEFAULTS.circle.width);
            let shadows = this._attrBool("shadows", DEFAULTS.shadows);

            // disable shadows if no circle
            if (circleWidth <= 0) {
                shadows = false;
            }
            // the drop-shadow filter URL is computed PER RENDER: on in-place renders
            // (structure key unchanged) the defs block below is skipped, and d3
            // treats an undefined style value as "remove the property" — a stale
            // or missing filterUrl would silently drop the shadow on refresh
            const filterUrl = shadows ? "url(#" + shadowID + ")" : null;
            // structure-affecting options changed (second label on/off, shadows on/off) ->
            // wipe the svg and rebuild it; everything else is updated per render below
            const structureKey = String(secondLabel) + "|" + String(shadows);
            if (this._structureKeyChanged(structureKey)) {
                // wipe the CONTENT CONTAINER's children only — the base class
                // owns the container and the frame nodes around it
                this._wipeContent();
                this._svg = null;
                this._clockElements = null;
                this._hands = null;
            }
            // get diff of local time and set time of the clock
            const startDate = this._attrStr("start-date");
            if (utils.isDefinedAndNotNull(startDate)) {
                try {
                    const givenTime = Date.parse(startDate);
                    this._diff = givenTime - this._time;
                } catch (e) {
                    utils.logError({
                        fct: "_renderBody",
                        msg: "Error while trying to parse clock date: itemData has to be an iso date. The local time will be used.",
                        err: e,
                        uid: this._uid
                    });
                }
            }
            // function to get width and height of svg
            const getSVGWidth = () => {
                return this.clientWidth;
            };
            const getSVGHeight = () => {
                return Math.floor(contentHeight / 2) - 2;
            };
            // render d3JS clock svg
            const factor = Math.min(getSVGWidth() / 2, getSVGHeight() * (secondLabel ? 1.05 : 1.2) - circleWidth / 3),
                hourScale = d3JS.scaleLinear().range([0, 330]).domain([0, 11]),
                minuteScale = d3JS.scaleLinear().range([0, 354]).domain([0, 59]),
                secondScale = d3JS.scaleLinear().range([0, 354]).domain([0, 59]),
                hourHandLength = factor * 0.35,
                minuteHandLength = factor * 0.55,
                secondHandLength = factor * 0.7,
                secondTickStart = factor * 0.7,
                // short ticks close to the rim
                hourTickStart = factor * 0.66,
                hourTickLength = factor * 0.06,
                // 12/3/6/9 labels close to the rim
                hourLabelRadius = factor * 0.63,
                clockCircleRadius = factor * 0.75,
                secondLabelRadius = factor * 0.835 + circleWidth / 3,
                hourLabelSize = Math.max(Math.floor(factor * 0.12), 12),
                secondLabelSize = Math.max(Math.floor(factor * 0.1), 9),
                hourLabelYOffset = hourLabelSize / 2.15,
                secondLabelYOffset = secondLabelSize / 2.15,
                clockLabelFontSize = Math.floor(factor * 0.13),
                clockLabel2YOffset = factor * 0.3,
                clockLabelYOffset = -(factor * 0.3) + clockLabelFontSize,
                clockHandCoverSize = factor * 0.03 * this._attrNum("hands-cover-size", DEFAULTS.hands.coverSize);
            this._handData = [
                {
                    type: "hour",
                    value: 0,
                    length: -hourHandLength,
                    scale: hourScale
                },
                {
                    type: "minute",
                    value: 0,
                    length: -minuteHandLength,
                    scale: minuteScale
                },
                {
                    type: "second",
                    value: 0,
                    length: -secondHandLength,
                    scale: secondScale,
                    balance: SECOND_HAND_BALANCE
                }
            ];
            // update the time
            this._updateTime();
            if (!this._svg) {
                this._svg = d3JS.select(this._contentContainer).append("svg").attr("id", svgID).attr("class", "bida-clock-svg");
            }
            // without a text label the analog clock carries no information for a screen
            // reader (just stray numbers) — hide it; with a label expose it as an image
            // with that label as accessible name; kept in sync on every render
            const svgLabel = this._attrStr("label");
            if (utils.isDefinedAndNotNull(svgLabel)) {
                this._svg
                    .attr("aria-hidden", null)
                    .attr("role", "img")
                    .selectAll("title")
                    .data([this._formatLabel(svgLabel)])
                    .join("title")
                    .text((d) => {
                        return d;
                    });
            } else {
                this._svg.selectAll("title").remove();
                this._svg.attr("role", null).attr("aria-hidden", "true");
            }
            this._svg.attr("width", getSVGWidth()).attr("height", getSVGHeight() * 2);
            if (!this._clockElements) {
                this._clockElements = this._svg.append("g").attr("transform", "translate(" + getSVGWidth() / 2 + "," + getSVGHeight() + ")");
                // define the 3d effect: soft drop shadow below the clock + radial
                // dome gradient so the face looks raised (works on any face color)
                if (shadows) {
                    const defs = this._svg.append("defs"),
                        filter = defs.append("filter").attr("id", shadowID).attr("x", "-40%").attr("y", "-40%").attr("width", "180%").attr("height", "180%");

                    filter.append("feDropShadow").attr("dx", 0).attr("dy", 6).attr("stdDeviation", 8).attr("flood-color", "#000").attr("flood-opacity", "0.28");
                    // r=52% of the bounding box = the circle radius, so the
                    // shading reaches the rim (slightly stronger at the bottom)
                    const faceGradient = defs.append("radialGradient").attr("id", shadowID + "-grad").attr("cx", "50%").attr("cy", "48%").attr("r", "52%");
                    faceGradient.append("stop").attr("offset", "0%").attr("stop-color", "#ffffff").attr("stop-opacity", "0");
                    faceGradient.append("stop").attr("offset", "75%").attr("stop-color", "#ffffff").attr("stop-opacity", "0");
                    faceGradient.append("stop").attr("offset", "100%").attr("stop-color", "#9e9e9e").attr("stop-opacity", "0.35");
                }
                this._clockElements
                    .append("g")
                    .append("circle")
                    .attr("class", "bida-clock-circle");
                // dome shading overlay for the raised-face look
                if (shadows) {
                    this._clockElements
                        .append("circle")
                        .attr("class", "bida-clock-face-gloss")
                        .style("fill", "url(#" + shadowID + "-grad)");
                }
                this._clockElements
                    .selectAll(".bida-clock-second-tick")
                    .data(d3JS.range(0, 60))
                    .enter()
                    .append("line")
                    .attr("class", "bida-clock-second-tick")
                    .attr("x1", 0)
                    .attr("x2", 0);
                this._clockElements
                    .selectAll(".bida-clock-hour-tick")
                    // no ticks where the 12/3/6/9 labels are
                    .data([1, 2, 4, 5, 7, 8, 10, 11])
                    .enter()
                    .append("line")
                    .attr("class", "bida-clock-hour-tick")
                    .attr("x1", 0)
                    .attr("x2", 0);
                this._clockElements
                    .selectAll(".bida-clock-hour-label")
                    .data(d3JS.range(3, 13, 3))
                    .enter()
                    .append("text")
                    .attr("class", "bida-clock-hour-label")
                    .attr("text-anchor", "middle");
                this._clockElements.append("text").attr("x", 0).attr("class", "bida-clock-label").attr("text-anchor", "middle");
                this._clockElements.append("text").attr("x", 0).attr("class", "bida-clock-label2").attr("text-anchor", "middle");
                if (secondLabel) {
                    this._clockElements
                        .selectAll(".bida-clock-second-label")
                        .data(d3JS.range(5, 61, 5))
                        .enter()
                        .append("text")
                        .attr("class", "bida-clock-second-label")
                        .attr("text-anchor", "middle");
                }
            }
            this._clockElements.attr("transform", "translate(" + getSVGWidth() / 2 + "," + getSVGHeight() + ")");
            this._clockElements.selectAll(".bida-clock-circle, .bida-clock-face-gloss").attr("x", 0).attr("y", 0).attr("r", clockCircleRadius);
            // circle styling is updated per render (not only at structure creation) so
            // circle-width/circle-color/circle-fill-color/shadows are reactive attributes
            this._clockElements
                .selectAll(".bida-clock-circle")
                .style("filter", filterUrl)
                .style("stroke", this._attrStr("circle-color", DEFAULTS.circle.color))
                .style("stroke-width", circleWidth + "px")
                .style("fill", this._attrStr("circle-fill-color", DEFAULTS.circle.fillColor));
            this._clockElements
                .selectAll(".bida-clock-second-tick")
                .attr("y1", secondTickStart)
                .attr("y2", secondTickStart + SECOND_TICK_LENGTH)
                .attr("transform", (d) => {
                    return "rotate(" + secondScale(d) + ")";
                })
                .style("stroke", this._attrStr("second-tick-color", DEFAULTS.second.tickColor));
            this._clockElements
                .selectAll(".bida-clock-hour-tick")
                .attr("y1", hourTickStart)
                .attr("y2", hourTickStart + hourTickLength)
                .attr("transform", (d) => {
                    return "rotate(" + hourScale(d) + ")";
                })
                .style("stroke", this._attrStr("hour-tick-color", DEFAULTS.hour.tickColor));
            this._clockElements
                .selectAll(".bida-clock-hour-label")
                .attr("x", (d) => {
                    return hourLabelRadius * Math.sin(hourScale(d) * RADIANS);
                })
                .attr("y", (d) => {
                    return -hourLabelRadius * Math.cos(hourScale(d) * RADIANS) + hourLabelYOffset;
                })
                .text((d) => {
                    return d;
                })
                .style("font-size", hourLabelSize + "px")
                .style("fill", this._attrStr("hour-label-color", DEFAULTS.hour.labelColor));
            // secondLabel is a boolean (attribute reader) — plain truthy check,
            // same as the structure build above
            if (secondLabel) {
                this._clockElements
                    .selectAll(".bida-clock-second-label")
                    .attr("x", (d) => {
                        return secondLabelRadius * Math.sin(secondScale(d) * RADIANS);
                    })
                    .attr("y", (d) => {
                        return -secondLabelRadius * Math.cos(secondScale(d) * RADIANS) + secondLabelYOffset;
                    })
                    .text((d) => {
                        return d;
                    })
                    .style("font-size", secondLabelSize + "px")
                    .style("fill", this._attrStr("second-label-color", DEFAULTS.second.labelColor));
            }
            const label = this._attrStr("label");
            if (utils.isDefinedAndNotNull(label)) {
                this._clockElements
                    .selectAll(".bida-clock-label")
                    .text(this._formatLabel(label))
                    .attr("y", clockLabelYOffset)
                    .style("font-size", clockLabelFontSize + "px")
                    .style("fill", this._attrStr("label-color", DEFAULTS.label.labelColor));
            }
            const label2 = this._attrStr("label-2");
            if (utils.isDefinedAndNotNull(label2)) {
                this._clockElements
                    .selectAll(".bida-clock-label2")
                    .text(this._formatLabel(label2))
                    .attr("y", clockLabel2YOffset)
                    .style("font-size", clockLabelFontSize + "px")
                    .style("fill", this._attrStr("label-color-2", DEFAULTS.label.labelColor2));
            }
            if (!this._hands) {
                this._hands = this._clockElements.append("g").attr("id", clockHandsID);
                this._clockElements.append("g").append("circle").attr("class", "bida-clock-hands-cover");
                this._hands.selectAll("line").data(this._handData).enter().append("line");
            }
            this._clockElements
                .selectAll(".bida-clock-hands-cover")
                .attr("x", 0)
                .attr("y", 0)
                .attr("r", clockHandCoverSize)
                .style("fill", this._attrStr("hand-cover-fill-color", DEFAULTS.hands.coverFillColor))
                .style("stroke", this._attrStr("hand-cover-stroke-color", DEFAULTS.hands.coverStrokeColor));
            this._hands
                .selectAll("line")
                .data(this._handData)
                .attr("class", (d) => {
                    return "bida-clock-" + d.type + "-hand";
                })
                .attr("x1", 0)
                .attr("y1", (d) => {
                    return d.balance ? d.balance : 0;
                })
                .attr("x2", 0)
                .attr("y2", (d) => {
                    return d.length;
                })
                .attr("transform", (d) => {
                    return "rotate(" + d.scale(d.value) + ")";
                })
                // per-hand colors, falling back to the common hand-color
                .style("stroke", (d) => {
                    return this._handColor(d.type);
                });
            // (Re-)start the tick interval
            this._stopTicking();
            this._startTicking();
        }
    }

    customElements.define("rw-bida-item-clock", RwBidaItemClock);
})();
