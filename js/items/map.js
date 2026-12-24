// js/items/map.js — <rw-bida-item-map>: the d3JS world map item as a custom
// element.
//
// Light DOM custom element; cross-cutting concerns (resize, payload
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// The complex payloads arrive via the inherited setData()/setConfig() methods
// (the dashboard core, js/script.js drawD3Map adapter, resolves the per-item >
// region precedence and passes the resolved options object); the point data
// arrives via setData(). The engine sanitizes every HTML-bearing tooltip field
// through its escape/sanitize gate (escapeOrSanitizeHTML) BEFORE the points
// reach the element, so the element renders the given tooltip HTML as-is and
// stays host-agnostic. Only scalars are reactive attributes:
//
//   <rw-bida-item-map map-url="map/" item-height="400"></rw-bida-item-map>
//
// Attribute schema:
//   map-url (string — the GeoJSON file names world-tour.json / world-zoom.json
//          are appended to it, so the URL should carry a trailing slash),
//   item-height (number — the FULL item height in px; the element subtracts its
//          frame nodes for the content height — see _contentHeight),
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js
// Payload channels:
//   setData(points) — array of {radius?, latitude, longitude, color?,
//          tooltip?, link?, linkTarget?}
//   setConfig(options) — {tour: {enabled, direction, speed, start,
//          shadowEffect}, circles: {color, radius, opacity, opacityHover,
//          shadows}, map: {stroke, strokeWidth, color, centerLongitude,
//          centerLatitude, initialZoom, zoomEnabled, shadows}}
//
// The GeoJSON is cached module-level per resolved URL (shared by every instance
// and render — the legacy drawD3Map cached in its engine closure).

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-map")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-map requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // tooltip, link, ... (js/base.js)
    const utils = window.RoWe.bida.utils;
    const d3JS = d3;
    // GeoJSON cache — module level, keyed by the resolved file URL; shared by
    // every instance and every render of the page
    const geoJSONCache = {};
    // standalone defaults — the engine adapter (js/script.js drawD3Map) passes
    // the resolved options via setConfig(); the internal DEFAULTS only fill what
    // is missing (standalone use)
    const DEFAULTS = {
        tour: {
            enabled: true,
            direction: "right",
            speed: 2,
            start: -30,
            shadowEffect: true
        },
        circles: {
            color: "var(--ut-palette-primary)",
            radius: 5,
            opacity: 0.8,
            opacityHover: 0.65,
            shadows: false
        },
        map: {
            stroke: "var(--ut-component-background-color)",
            strokeWidth: "0.5px",
            color: "var(--ut-component-text-default-color)",
            centerLongitude: 0,
            centerLatitude: 0,
            initialZoom: 1,
            zoomEnabled: true,
            shadows: true
        }
    };

    // helper: define an svg drop-shadow filter for the map's shadow effect
    const defineSVGShadows = (pSVG, pID, pY, pX, pSize) => {
        const defs = pSVG.append("defs"),
            filter = defs.append("filter").attr("id", pID);

        filter
            .append("feGaussianBlur")
            .attr("in", "SourceAlpha")
            .attr("stdDeviation", pSize)
            .attr("result", "blur");

        filter
            .append("feOffset")
            .attr("in", "blur")
            .attr("dx", pX)
            .attr("dy", pY)
            .attr("result", "offsetBlur");

        filter
            .append("feFlood")
            .attr("in", "offsetBlur")
            .attr("flood-color", "#000")
            .attr("flood-opacity", "0.26")
            .attr("result", "offsetColor");

        filter
            .append("feComposite")
            .attr("in", "offsetColor")
            .attr("in2", "offsetBlur")
            .attr("operator", "in")
            .attr("result", "offsetBlur");

        const feMerge = filter.append("feMerge");

        feMerge
            .append("feMergeNode")
            .attr("in", "offsetBlur");

        feMerge
            .append("feMergeNode")
            .attr("in", "SourceGraphic");
    };

    class RwBidaItemMap extends BidaItemBase {
        static get observedAttributes() {
            return [...super.observedAttributes, "item-height", "map-url"];
        }

        constructor() {
            super();
            // live d3 state of the current render — the resize handler updates it
            // in place (zoom state + tour elapsed time survive a window resize,
            // like the legacy container$.on("resize") did)
            this._mapState = null;
            // structure key of the current map — the structural config inputs
            // that force a full rebuild when they change; equal keys → the
            // circle points are rebound in place (tour rotation + zoom survive)
            // circle rebind function of the current render — binds the initial
            // points and every in-place data update (d3 enter/update/exit join),
            // so a refresh with changed points rebinds without a rebuild
            this._circleJoin = null;
            // tour animation state — the d3 timer instance, its callback and the
            // elapsed-time bookkeeping the legacy drawD3Map kept in closures
            this._tourTimer = null;
            this._tourCallback = null;
            this._tourStartTime = 0;
            this._tourTotalElapsed = 0;
            // render generation — an async GeoJSON callback only draws for the
            // generation that started it (a re-render/disconnect invalidates it)
            this._renderGen = 0;
        }

        // -------------------------------------------------------------------
        // lifecycle hooks (base class calls these from connected/disconnectedCallback
        // and from its visibilitychange binding) — the tour timer stops on a
        // hidden tab and restarts on a visible one (the legacy bound its own
        // visibilitychange listener per draw)
        // -------------------------------------------------------------------
        _pause() {
            // same bookkeeping as the hover pause (mouseover handler): record the
            // elapsed tour time so _resume continues smoothly — the tour callback
            // derives rotation from (now - _tourStartTime); without compensation
            // the projection jumps by tourSpeed × hidden-duration when the tab
            // becomes visible again
            if (this._tourTimer) {
                this._tourTotalElapsed = d3JS.now() - this._tourStartTime;
            }
            this._stopTour();
        }

        _resume() {
            if (this._tourTimer) {
                this._tourStartTime = d3JS.now() - this._tourTotalElapsed;
                this._tourTimer.restart(this._tourCallback);
            }
        }

        _teardown() {
            // the base disconnectedCallback already cleared every registry timer —
            // stop the d3 tour timer and drop the live d3 state so a re-connect
            // rebuilds from the payload like a fresh legacy draw did
            this._stopTour();
            this._tourTimer = null;
            this._tourCallback = null;
            this._mapState = null;
            this._circleJoin = null;
            this._renderGen++;
        }

        // -------------------------------------------------------------------
        // resize — the legacy bound container$.on("resize") and updated the
        // svg/projection IN PLACE (zoom state + tour elapsed time survive a
        // resize); the base's ResizeObserver drives the same in-place update
        // here instead of a full re-render
        // -------------------------------------------------------------------
        _onResize() {
            this._debounceResize(() => {
                const width = this.clientWidth;
                if (width !== this._lastWidth) {
                    this._lastWidth = width;
                    this._updateMapSize();
                }
            });
        }

        // update the svg box + projection translate after a resize — mirrors the
        // legacy container$.on("resize") handler (in place, no rebuild)
        _updateMapSize() {
            const state = this._mapState;
            if (!state) {
                return; // GeoJSON not loaded yet — the render sizes to the current box
            }
            const contentHeight = this._contentHeight,
                width = this.clientWidth;
            state.svg.attr("width", width).attr("height", contentHeight);
            state.projection.translate([width / 2, contentHeight / 2]);
            state.projectionChanged();
        }

        _stopTour() {
            if (this._tourTimer) {
                this._tourTimer.stop();
            }
        }

        // -------------------------------------------------------------------
        // GeoJSON load — module-level cache keyed by the resolved file URL (the
        // legacy drawD3Map cached in its engine closure); a cache hit renders
        // synchronously, a miss fetches and only draws for the render generation
        // that started the request (a re-render/disconnect invalidates it)
        // -------------------------------------------------------------------
        _loadGeoJSON(pFileName, pOnLoaded) {
            const baseUrl = this._attrStr("map-url");
            if (!baseUrl) {
                utils.logError({
                    fct: "_loadGeoJSON",
                    msg: "The map-url attribute is missing — the world map cannot load its GeoJSON file. Set the map-url attribute (trailing slash) to the folder that holds world-tour.json / world-zoom.json.",
                    uid: this._uid
                });
                return;
            }
            const url = baseUrl + pFileName,
                gen = this._renderGen;
            if (geoJSONCache[url]) {
                pOnLoaded(geoJSONCache[url]);
                return;
            }
            $.getJSON(url, (data) => {
                geoJSONCache[url] = data;
                // the callback may arrive after a re-render or disconnect — only
                // the generation that started the request may draw
                if (gen === this._renderGen && this.isConnected) {
                    pOnLoaded(data);
                }
            }).fail((pJqXHR, pStatus, pError) => {
                // navigation-abort guard: an aborted request (browser navigating
                // away) is not a genuine failure — skip the error log + surface
                if (utils.isNavigationAbort(pJqXHR, pStatus)) {
                    utils.logInfo({
                        fct: "_loadGeoJSON",
                        msg: "GeoJSON request canceled due to page navigation — error display suppressed",
                        uid: this._uid
                    });
                    return;
                }
                // GeoJSON load failed (404 / network / parse error) — without the
                // world geometry the map cannot draw; surface it through the
                // element's error path (the adapter shows the region message)
                utils.logError({
                    fct: "_loadGeoJSON",
                    msg: "GeoJSON load failed: " + url,
                    status: pStatus,
                    error: pError,
                    uid: this._uid
                });
                if (gen === this._renderGen && this.isConnected && typeof this.onRenderError === "function") {
                    this.onRenderError(new Error("GeoJSON load failed: " + url));
                }
            });
        }

        // -------------------------------------------------------------------
        // render — the attributes (scalars) and payload channels (setData/
        // setConfig) are the single state (the base class coalesces batches
        // into ONE render). The structure key (resolved options + map-url +
        // height) decides between two paths: identical key → the circle points
        // are rebound in place via the stored d3 join (tour rotation, zoom and
        // the GeoJSON all survive); changed key → full rebuild (wipe + svg
        // from scratch). The rendering logic mirrors the legacy drawD3Map 1:1 —
        // ortho (tour) vs naturalEarth1 projection, GeoJSON load + cache,
        // circle points with tooltip/link events, the d3 tour timer and the
        // zoom behavior. The HTML-bearing tooltip fields arrive pre-sanitized
        // (engine gate) and are rendered as-is.
        // -------------------------------------------------------------------
        _renderBody() {
            const contentHeight = this._contentHeight,
                cfg = this._mergeConfig(DEFAULTS);
            // the point data arrives via setData() — shape-guard defensively: a
            // malformed payload must not break the whole dashboard
            const points = this._dataAsArray();
            // structure key — the resolved options (tour/circles/map config),
            // the GeoJSON base url and the height: everything that determines
            // the map's structure. Identical key → the circle points are rebound
            // in place below (tour rotation + zoom state survive); changed key
            // → full rebuild.
            const structureKey = JSON.stringify({
                cfg: cfg,
                mapUrl: this._attrStr("map-url"),
                contentHeight: contentHeight
            });
            // data-only update: identical structure → rebind the circle points
            // in place — the svg, projection, tour timer and zoom behavior all
            // survive (no wipe, no rebuild, no tour restart)
            const structureChanged = this._structureKeyChanged(structureKey);
            if (!structureChanged && this._mapState !== null && this._circleJoin !== null) {
                utils.logInfo({
                    fct: "_renderBody",
                    msg: "map structure unchanged — circle points rebound in place",
                    uid: this._uid
                });
                this._circleJoin(points);
                return;
            }
            // structure changed (or first render) → full rebuild: invalidate any
            // pending async GeoJSON callback from a previous render and stop the
            // previous tour timer — a re-render must not leave a stale timer
            // rotating a detached projection
            this._renderGen++;
            this._stopTour();
            this._tourTimer = null;
            this._tourCallback = null;
            this._mapState = null;
            this._circleJoin = null;
            // wipe the previous render — the CONTENT CONTAINER's children only;
            // the base class owns the container and the frame nodes around it
            this._wipeContent();
            // resolved options — the engine adapter resolves the per-item > region
            // precedence, the internal DEFAULTS fill every missing leaf
            const isTour = !!cfg.tour.enabled,
                tourSpeed = cfg.tour.speed / 2000,
                tourStart = cfg.tour.start,
                circleShadows = !!cfg.circles.shadows,
                circlesRadius = cfg.circles.radius,
                circlesColor = cfg.circles.color,
                circlesOpacity = cfg.circles.opacity,
                circlesOpacityHover = cfg.circles.opacityHover,
                centerLongi = cfg.map.centerLongitude,
                centerLati = cfg.map.centerLatitude,
                initialZoom = cfg.map.initialZoom,
                zoomEnabled = !!cfg.map.zoomEnabled,
                mapColor = cfg.map.color,
                mapStroke = cfg.map.stroke,
                mapStrokeWidth = cfg.map.strokeWidth,
                mapShadows = !!cfg.map.shadows;
            let tourShadowEffect = cfg.tour.shadowEffect;
            if (!isTour) {
                tourShadowEffect = false;
            }
            // svg filter/gradient ids — unique per element instance
            const shadowID = this._uid + "-shadow",
                oceanID = this._uid + "-ocean",
                highlightID = this._uid + "-highlight",
                shadingID = this._uid + "-shading";
            let ocean,
                highlight,
                shading,
                shadowURL = null,
                mapShadowURL = null,
                circleShadowURL = null,
                paths,
                circles,
                projection;
            // function to get width and height of svg — the legacy measured the
            // item container; the element measures its own box (same content width)
            const getSVGWidth = () => {
                return this.clientWidth;
            };
            const getSVGHeight = () => {
                return contentHeight;
            };
            // function to get center of map
            const getCenter = () => {
                return [getSVGWidth() / 2, getSVGHeight() / 2];
            };
            // define svg and set size of svg
            const svg = d3JS.select(this._contentContainer)
                            .append("svg")
                            .attr("class", "bida-map-svg")
                            .attr("role", "img")
                            .attr("aria-label", utils.getApexMessage("BIDA.WORLD_MAP"))
                            .attr("width", getSVGWidth())
                            .attr("height", getSVGHeight());
            // define shadows
            if (mapShadows || circleShadows) {
                defineSVGShadows(svg, shadowID, 2, 2, 1);
                shadowURL = "url(#" + shadowID + ")";
            }
            // set projection e.g. map type
            if (isTour) {
                projection = d3JS
                    .geoOrthographic()
                    .scale(getSVGHeight() / 2.5 + 20)
                    .translate(getCenter());
                // the tour elapsed-time bookkeeping the legacy drawD3Map kept in
                // draw-level closures
                this._tourStartTime = d3JS.now();
                this._tourTotalElapsed = 0;
            } else {
                projection = d3JS
                    .geoNaturalEarth1()
                    .center([centerLongi, centerLati])
                    .scale((getSVGHeight() / 2.5) * initialZoom)
                    .translate(getCenter());
            }
            // define path with current projection
            const path = d3JS.geoPath().projection(projection);
            // function to render the d3JS map when the map json is loaded —
            // mirrors the legacy render(data) closure 1:1
            const render = (data) => {
                const g = svg.append("g");
                if (tourShadowEffect) {
                    const oceanEff = svg.append("defs").append("radialGradient").attr("id", oceanID).attr("cx", "75%").attr("cy", "25%");
                    oceanEff.append("stop").attr("offset", "5%").attr("stop-color", "#fff");
                    oceanEff.append("stop").attr("offset", "100%").attr("stop-color", "rgb(240,240,240)");
                    const highlightEff = svg.append("defs").append("radialGradient").attr("id", highlightID).attr("cx", "75%").attr("cy", "25%");
                    highlightEff.append("stop").attr("offset", "5%").attr("stop-color", "rgb(250,250,250)").attr("stop-opacity", "0.3");
                    highlightEff.append("stop").attr("offset", "100%").attr("stop-color", "rgb(230,230,230)").attr("stop-opacity", "0.15");
                    const shadingEff = svg.append("defs").append("radialGradient").attr("id", shadingID).attr("cx", "55%").attr("cy", "45%");
                    shadingEff.append("stop").attr("offset", "30%").attr("stop-color", "#fff").attr("stop-opacity", "0");
                    shadingEff.append("stop").attr("offset", "100%").attr("stop-color", "rgb(220,220,220)").attr("stop-opacity", "0.3");
                    ocean = g
                        .append("circle")
                        .attr("cx", getSVGWidth() / 2)
                        .attr("cy", getSVGHeight() / 2)
                        .attr("r", projection.scale())
                        .style("fill", "url(#" + oceanID + ")");
                }
                // add map paths
                if (mapShadows) {
                    mapShadowURL = shadowURL;
                }
                paths = g
                    .append("path")
                    .attr("d", path(data))
                    .attr("class", "bida-map-path")
                    .style("filter", mapShadowURL)
                    .style("stroke", mapStroke)
                    .style("stroke-width", mapStrokeWidth)
                    .style("fill", mapColor);
                if (tourShadowEffect) {
                    highlight = g
                        .append("circle")
                        .attr("cx", getSVGWidth() / 2)
                        .attr("cy", getSVGHeight() / 2)
                        .attr("r", projection.scale())
                        .style("fill", "url(#" + highlightID + ")");
                    shading = g
                        .append("circle")
                        .attr("cx", getSVGWidth() / 2)
                        .attr("cy", getSVGHeight() / 2)
                        .attr("r", projection.scale())
                        .style("fill", "url(#" + shadingID + ")");
                }
                // add circles — via the join the element stores for in-place
                // updates: the same function binds the initial points and every
                // data-only refresh (enter/update/exit), so a refresh with
                // changed points rebinds in place (tour rotation + zoom survive)
                // instead of rebuilding the whole svg. The enter function must
                // NOT chain .filter() here: on a data-only refresh every point
                // matches the update pass, so enter() is an all-holes sparse
                // selection, and d3's join returns enter.merge(update) — merge
                // sizes by the caller's group, so a filtered (dense-empty)
                // enter collapses the whole join to an empty selection and
                // freezes the points (projectionChanged would update nothing).
                // Points with a non-positive radius stay invisible via their r
                // attribute instead — same visual result as a legacy filter.
                if (circleShadows) {
                    circleShadowURL = shadowURL;
                }
                // accessible name for a focused map circle — the tooltip text as
                // plain text when the point carries one, otherwise the generic
                // localized name
                const circleLabel = (d) => {
                    return utils.isDefinedAndNotNull(d.tooltip)
                        ? $("<div>").html(d.tooltip).text()
                        : utils.getApexMessage("BIDA.MAP_POINT");
                };
                this._circleJoin = (pPoints) => {
                    circles = g
                        .selectAll(".bida-map-circle")
                        .data(pPoints)
                        .join(
                            (enter) =>
                                enter
                                    .append("circle")
                                    .attr("class", "bida-map-circle")
                                    .style("filter", circleShadowURL)
                                    .attr("fill", (d) => {
                                        return d.color || circlesColor;
                                    })
                                    .style("opacity", circlesOpacity)
                                    .on("mouseover", function (event, d) {
                                        if (utils.isDefinedAndNotNull(d.link)) {
                                            $(this).css("cursor", "pointer");
                                        }
                                        if (utils.isDefinedAndNotNull(d.tooltip)) {
                                            // sanitized in the engine (escapeOrSanitizeHTML gate) — render as-is
                                            utils.tooltip.show(d.tooltip);
                                        }
                                        $(this).css("opacity", circlesOpacityHover);
                                    })
                                    .on("mousemove", (event, d) => {
                                        if (utils.isDefinedAndNotNull(d.tooltip)) {
                                            utils.tooltip.setPosition(event);
                                        }
                                    })
                                    .on("mouseout", () => {
                                        utils.tooltip.hide();
                                    })
                                    .on("click", (event, d) => {
                                        if (utils.isDefinedAndNotNull(d.link)) {
                                            utils.link(d.link, d.linkTarget);
                                        }
                                    })
                                    .on("focus", function (event, d) {
                                        if (utils.isDefinedAndNotNull(d.tooltip)) {
                                            utils.tooltip.show(d.tooltip);
                                            // position at the circle + wire aria-describedby —
                                            // the heatmap focus pattern (review A11Y)
                                            const rect = this.getBoundingClientRect();
                                            utils.tooltip.setPosition({
                                                pageX: rect.left + window.scrollX,
                                                pageY: rect.top + window.scrollY,
                                                preventDefault: function () {},
                                                target: this
                                            });
                                        }
                                        $(this).css("opacity", circlesOpacityHover);
                                    })
                                    .on("blur", function () {
                                        utils.tooltip.hide();
                                    })
                                    .on("keydown", function (event, d) {
                                        let delta;
                                        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                                            delta = 1;
                                        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                                            delta = -1;
                                        } else if (event.key === "Enter") {
                                            // same activation as click — follow the point link
                                            if (utils.isDefinedAndNotNull(d.link)) {
                                                utils.link(d.link, d.linkTarget);
                                            }
                                            return;
                                        } else {
                                            return;
                                        }
                                        // arrows must not scroll the page while navigating
                                        event.preventDefault();
                                        const els = circles.nodes(),
                                            currentIndex = els.indexOf(this),
                                            targetEl = els[currentIndex + delta];
                                        if (targetEl) {
                                            // roving tabindex follows the focus
                                            els[currentIndex].setAttribute("tabindex", "-1");
                                            targetEl.setAttribute("tabindex", "0");
                                            targetEl.focus();
                                        }
                                    })
                                    .attr("transform", (d) => {
                                        return "translate(" + projection([d.longitude, d.latitude]) + ")";
                                    })
                                    .attr("r", (d) => {
                                        return utils.isDefinedAndNotNull(d.radius) ? d.radius : circlesRadius;
                                    }),
                            // data-only update: re-position/resize the existing
                            // circles — the handlers stay bound from the enter
                            // pass (the structure key guarantees identical config)
                            (update) =>
                                update
                                    .attr("fill", (d) => {
                                        return d.color || circlesColor;
                                    })
                                    .attr("transform", (d) => {
                                        return "translate(" + projection([d.longitude, d.latitude]) + ")";
                                    })
                                    .attr("r", (d) => {
                                        return utils.isDefinedAndNotNull(d.radius) ? d.radius : circlesRadius;
                                    }),
                            (exit) => exit.remove()
                        );
                    // keyboard access (review A11Y-1): roving tabindex — exactly
                    // one circle is the tab stop; arrow keys move focus between
                    // the circles in data order
                    circles
                        .attr("tabindex", (d, i) => {
                            return i === 0 ? "0" : "-1";
                        })
                        .attr("aria-label", (d) => circleLabel(d));
                };
                this._circleJoin(points);
                // update elements when projection changed
                const projectionChanged = () => {
                    paths.attr("d", path(data));
                    if (tourShadowEffect) {
                        ocean
                            .attr("cx", getSVGWidth() / 2)
                            .attr("cy", getSVGHeight() / 2)
                            .attr("r", projection.scale());
                        highlight
                            .attr("cx", getSVGWidth() / 2)
                            .attr("cy", getSVGHeight() / 2)
                            .attr("r", projection.scale());
                        shading
                            .attr("cx", getSVGWidth() / 2)
                            .attr("cy", getSVGHeight() / 2)
                            .attr("r", projection.scale());
                    }
                    circles
                        .attr("transform", (d) => {
                            return "translate(" + projection([d.longitude, d.latitude]) + ")";
                        })
                        .attr("r", (d) => {
                            if (isTour) {
                                const gdistance = d3JS.geoDistance([d.longitude, d.latitude], projection.invert(getCenter()));
                                if (gdistance > 1.57) {
                                    return 0;
                                }
                            }
                            return utils.isDefinedAndNotNull(d.radius) ? d.radius : circlesRadius;
                        });
                };
                // add animated tour when options is set but then disable zoom and pan
                if (isTour) {
                    let i = 0;
                    // set direction of tour
                    const direction = cfg.tour.direction === "left" ? 1 : -1;
                    // create tour animation
                    const timerCallback = () => {
                        i += 1;
                        // throttle fps of d3JS animation
                        if (i % 60 === 0) {
                            if (!this.isConnected) {
                                this._stopTour();
                            }
                            // reset i
                            i = 0;
                        }
                        if (i % 3 === 0) {
                            const elapsedTime = d3JS.now() - this._tourStartTime;
                            projection.rotate([((tourSpeed * elapsedTime) + tourStart) * direction, -10, 0]);
                            projectionChanged();
                        }
                    };
                    this._tourCallback = timerCallback;
                    this._tourTimer = d3JS.timer(timerCallback);
                    svg.on("mouseover", () => {
                        this._tourTotalElapsed = d3JS.now() - this._tourStartTime;
                        this._stopTour();
                    });
                    svg.on("mouseout", () => {
                        this._tourStartTime = d3JS.now() - this._tourTotalElapsed;
                        if (this._tourTimer) {
                            this._tourTimer.restart(this._tourCallback);
                        }
                    });
                } else {
                    if (zoomEnabled) {
                        // enable pan and zoom
                        const zoom = d3JS
                            .zoom()
                            .scaleExtent([1, 8])
                            .on("zoom", (event) => {
                                g.attr("transform", event.transform);
                            });
                        svg.call(zoom);
                        // init zoom on mouse rightclick
                        svg.on("contextmenu", (event) => {
                            event.preventDefault();
                            svg.call(zoom.transform, d3JS.zoomIdentity.scale(1));
                        });
                    }
                }
                // live state for the in-place resize update (_onResize) — the
                // legacy re-bound container$.on("resize") on every render; the
                // base ResizeObserver calls _onResize once per size change
                this._mapState = {
                    svg: svg,
                    projection: projection,
                    projectionChanged: projectionChanged
                };
            };
            // load the map json (module-level cache) and draw the map
            this._loadGeoJSON(isTour ? "world-tour.json" : "world-zoom.json", render);
        }
    }

    customElements.define("rw-bida-item-map", RwBidaItemMap);
})();
