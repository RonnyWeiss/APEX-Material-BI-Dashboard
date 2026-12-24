// the factory is consumed externally: the install SQL / harness inline code
// calls it as a page global — never referenced inside the file
// eslint-disable-next-line no-unused-vars
const apexBIDashBoard = (apex, $, DOMPurify) => {
    "use strict";
    const utils = window.RoWe.bida.utils;
    // ---------------------------------------------------------------------------
    // Used to set parameter from data or from config
    // ---------------------------------------------------------------------------
    const setObjectParameter = (srcValue, cfgValue, convData2Bool) => {
        if (convData2Bool) {
            if (typeof srcValue !== "undefined" && srcValue != null) {
                if (srcValue === 1 || srcValue === "true") {
                    return true;
                } else {
                    return false;
                }
            } else {
                return cfgValue;
            }
        } else {
            if (utils.isDefinedAndNotNull(srcValue)) {
                return srcValue;
            } else {
                return cfgValue;
            }
        }
    };
    // helper: set an attribute on an element only if the value is defined
    // (not undefined) — avoids the isDefinedAndNotNull boilerplate at call sites
    const setAttrIfDefined = (pElement, pName, pValue) => {
        if (typeof pValue !== "undefined" && pValue !== null && pValue !== "") {
            pElement.setAttribute(pName, String(pValue));
        }
    };
    // helper: set-or-REMOVE an item frame attribute — the payload is the single
    // source of truth for the item frame: a dropped/empty frame value removes
    // the attribute so the element drops the frame node (setAttrIfDefined only
    // skips undefined — stale frame nodes would survive a removed title/subtext/
    // options link, e.g. the harness "Toggle item chrome")
    const setItemFrameAttribute = (pElement, pAttributeName, pAttributeValue) => {
        if (pAttributeValue === undefined || pAttributeValue === null || pAttributeValue === "") {
            pElement.removeAttribute(pAttributeName);
        } else {
            pElement.setAttribute(pAttributeName, String(pAttributeValue));
        }
    };
    // helper: find the item's web component among the col div's children — null
    // when no element exists yet (first render of an unknown item type)
    const findItemElement = (pItemSelector) => {
        const itemChildren = $(pItemSelector)[0].children;
        for (let childIndex = 0; childIndex < itemChildren.length; childIndex++) {
            const localName = itemChildren[childIndex].localName;
            if (localName && localName.startsWith("rw-bida-item-")) {
                return itemChildren[childIndex];
            }
        }
        return null;
    };
    // helper: find-or-create the typed item web component in the col div — the
    // per-item error path (pOnError) is wired once, at creation
    const getOrCreateElement = (pSel$, pTagName, pOnError) => {
        let element = pSel$.find(pTagName)[0];
        if (!element) {
            element = document.createElement(pTagName);
            if (utils.isDefinedAndNotNull(pOnError)) {
                element.onRenderError = pOnError;
            }
            pSel$.append(element);
        }
        return element;
    };
    // helper: create the generic frame element (<rw-bida-item-frame>, registered
    // in js/base.js) for an item region that has no specific item web component —
    // the frame (title/subtext/options links) then survives error/no-data states
    // instead of disappearing together with the missing content element.
    // onRenderError only logs: the generic element IS the error fallback, so a
    // render error routed back through it could loop.
    const createGenericFrameElement = (pItemSelector) => {
        const element = document.createElement("rw-bida-item-frame");
        element.onRenderError = (pError) => {
            utils.logError({
                fct: "createGenericFrameElement",
                msg: "Error while trying to render the generic frame element",
                err: pError
            });
        };
        $(pItemSelector).append(element);
        return element;
    };
    // helper: ensure an item region has a frame-owning element — the specific item
    // web component when the type produced one, otherwise the generic frame
    // element. The frame (title/subtext/options links) therefore survives every
    // state (normal, error, no-data) for every item.
    const ensureItemElement = (pItemSelector) => {
        const element = findItemElement(pItemSelector) || createGenericFrameElement(pItemSelector);
        // the generic frame element never receives the specific-element scalar
        // attributes — mirror the resolved item height from the col div's inline
        // min-height so the element's _contentHeight (and therefore the state
        // message box geometry, incl. the bottom-anchored options links) matches
        // the item box instead of collapsing to the message height
        if (!element.hasAttribute("item-height")) {
            const itemHeight = $(pItemSelector).css("min-height");
            if (itemHeight && itemHeight !== "0px") {
                element.setAttribute("item-height", itemHeight);
            }
        }
        return element;
    };
    // helper: show the error state of an item region — routes to the element's
    // internal state API (the frame survives, the content container shows the
    // message); creates the generic frame element when no specific element
    // exists, so the frame is never lost.
    const showItemErrorMessage = (pItemSelector, pMessage) => {
        ensureItemElement(pItemSelector).showErrorMessage(pMessage);
    };
    // helper: show the no-data state of an item region — same routing as
    // showItemErrorMessage
    const showItemNoDataMessage = (pItemSelector, pMessage) => {
        ensureItemElement(pItemSelector).showNoDataMessage(pMessage);
    };
    // ---------------------------------------------------------------------------
    // Used to add the footer to the region
    // ---------------------------------------------------------------------------
    const addCFooter = (pRegion) => {
        // get-or-create — reconciled renders keep the container children (no more
        // container$.empty()), so the footer must not accumulate across refreshes
        if ($(pRegion).children(".bida-c-footer").length > 0) {
            return;
        }
        const footer$ = $("<div></div>")
            .addClass("bida-c-footer")
            .css("position", "absolute")
            .css("margin", "-5px")
            .css("bottom", "0px")
            .css("right", "10px")
            .css("font-size", "9px")
            .css("color", "rgb(0,0,0,0.3)")
            .css("line-height", "9px");

        const logoHeart$ = utils.getIcon$("fa-heart")
            .css("font-size", "9px")
            .css("color", "inherit")
            .css("opacity", "0.3")
            .css("line-height", "10px");
        const link$ = $("<a></a>")
            .attr("href", "https://linktr.ee/ronny.weiss")
            .attr("target", "_blank")
            .attr("rel", "noopener")
            // icon-only link — aria-label is the only accessible name for screen
            // readers; hardcoded English on purpose (message-table exception,
            // see .agents/workflows/text-messages.md)
            .attr("aria-label", "Developer website, opens in new tab")
            .css("color", "inherit")
            .append(logoHeart$);

        const logoAPEX$ = utils.getIcon$("fa-apex")
            .css("font-size", "9px")
            .css("color", "inherit")
            .css("opacity", "0.3")
            .css("line-height", "10px");

        const link1$ = $("<a></a>")
            .attr("href", "https://oracleapex.com")
            .attr("target", "_blank")
            .attr("rel", "noopener")
            // icon-only link — aria-label is the only accessible name for screen
            // readers; hardcoded English on purpose (message-table exception)
            .attr("aria-label", "Oracle APEX, opens in new tab")
            .css("color", "inherit")
            .append(logoAPEX$);

        footer$
            .append("Build with ")
            .append(link$)
            .append(" for ")
            .append(link1$);
        $(pRegion).append(footer$);
    };
    // ---------------------------------------------------------------------------
    // function to escape html — the escape gate is the region's escape_output
    // setting (pRequireHTMLEscape); the "sanitizer" feature keyword re-activates
    // the DOMPurify gate (pOptions.features / pOptions.purifyOptions); everything
    // else passes through as given
    // ---------------------------------------------------------------------------
    const escapeOrSanitizeHTML = (pHTML, pOptions, pIsSafeItem, pRequireHTMLEscape) => {
        // escape html if escape is set
        if (pRequireHTMLEscape !== false) {
            return utils.escapeHTML(pHTML);
        }
        // if safe item return full html
        if (pIsSafeItem === true) {
            return pHTML;
        }
        // if sanitizer is activated sanitize html
        if ($.inArray("sanitizer", pOptions.features || []) > -1) {
            return DOMPurify.sanitize(pHTML, pOptions.purifyOptions);
        }
        // otherwise the html passes through as given — the app author controls
        // escaping via pRequireHTMLEscape, safe items render their html as-is
        return pHTML;
    };
    // helper: gate the HTML-bearing tooltip field per row (chart + heatmap value
    // payloads) — the gate stays in the engine; the element renders the given
    // tooltip HTML as-is
    const gateTooltipRows = (pRows, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape) =>
        Array.isArray(pRows) ? pRows.map((rowData) => {
            const safeRow = Object.assign({}, rowData);
            if (utils.isDefinedAndNotNull(safeRow.tooltip)) {
                safeRow.tooltip = escapeOrSanitizeHTML(safeRow.tooltip, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
            }
            return safeRow;
        }) : [];
    return {
        initialize: (
            pRegionID,
            pRegionIDRefresh,
            pAjaxID,
            pNoDataMsg,
            pErrMsg,
            pDefaultConfigJSON,
            pLoadingMethod,
            pChartConfigJSON,
            pItems2Submit,
            pItems2SubmitImg,
            pRequireHTMLEscape,
            pPurifyOptions,
            pMapURL,
            pMapOptions,
            pTableConfigJSON,
            pClockOptions,
            pCalendarOptions,
            pAdvancedFeatures
        ) => {
            utils.logInfo({
                fct: "initialize",
                arguments: {
                    pRegionID: pRegionID,
                    pRegionIDRefresh: pRegionIDRefresh,
                    pAjaxID: pAjaxID,
                    pNoDataMsg: pNoDataMsg,
                    pErrMsg: pErrMsg,
                    pDefaultConfigJSON: pDefaultConfigJSON,
                    pLoadingMethod: pLoadingMethod,
                    pChartConfigJSON: pChartConfigJSON,
                    pItems2Submit: pItems2Submit,
                    pItems2SubmitImg: pItems2SubmitImg,
                    pRequireHTMLEscape: pRequireHTMLEscape,
                    pPurifyOptions: pPurifyOptions,
                    pMapURL: pMapURL,
                    pMapOptions: pMapOptions,
                    pTableConfigJSON: pTableConfigJSON,
                    pClockOptions: pClockOptions,
                    pCalendarOptions: pCalendarOptions,
                    pAdvancedFeatures: pAdvancedFeatures
                }
            });
            const containerIDSel = "#" + pRegionID,
                container$ = $(containerIDSel),
                loaderSel = "#" + pRegionIDRefresh;
            const timers = {};
            // drag control holder — drawGridItems re-points enable/disable at the
            // current render's closures on every render (the drag engine instance
            // persists per region); the region API
            // (apex.region(...).enableSort/disableSort) delegates here
            const dragControl = { enable: null, disable: null };
            let dragInstance = null,
                gridDragActive = false,
                keepScroll = 0,
                asyncAjaxReference = 0;
            // grid row metrics — the row quantum + the vertical gap the row spans
            // absorb. Read LIVE inside updateGridRowSpans (below), not captured
            // once: a load-time change of the CSS variables (late theme CSS,
            // theme roller) must not leave the span math on stale values.
            // (css/grid.css defines both on :root.)
            const getGridRowMetrics = () => ({
                unit: utils.getCssVarInPx("--bida-grid-row-unit") || 8,
                gap: utils.getCssVarInPx("--bida-container-item-margin")
            });
            // masonry replacement (26.12.15): the browser places the columns
            // natively (CSS grid, normal flow); JS only quantizes each item's
            // height into whole row tracks so the vertical rhythm matches the old
            // masonry margin — span = the number of tracks fitting height + gap
            const updateGridRowSpans = () => {
                const metrics = getGridRowMetrics();
                container$.children(".bida-container-item").each(function () {
                    const span = Math.max(1, Math.ceil((this.offsetHeight + metrics.gap) / metrics.unit));
                    this.style.gridRowEnd = "span " + span;
                });
                $(document).scrollTop(keepScroll);
            };
            // ONE ResizeObserver for the region's lifetime: the container watch
            // catches breakpoint/width changes, the per-item watches (drawItemRegion
            // observes each new col and unobserves removed ones) catch content
            // growth (async data, table rows, toggled chrome) — no item-list
            // caching like masonry had, nothing to reload
            const gridResizeObserver = new ResizeObserver(
                utils.debounce(() => {
                    // drag in progress: layout churn mid-drag is exactly what
                    // the oscillation feeds on — spans are re-quantized once on
                    // end (the grid flow stays DENSE throughout, no flow switch:
                    // see .bida-container--dragging in css/grid.css)
                    if (gridDragActive) {
                        return;
                    }
                    if (!document.hidden && container$.is(":visible")) {
                        updateGridRowSpans();
                    }
                })
            );
            // settle pass: after first paint the theme fonts land and the frame
            // metrics change once (the APEX theme swaps them post-load; the
            // harness has no theme fonts, so this never shows there) — re-
            // quantize the row spans when the fonts are ready and again at
            // window load so the grid never shows a post-load spacing jump
            if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
                document.fonts.ready.then(() => updateGridRowSpans());
            }
            window.addEventListener("load", () => updateGridRowSpans());
            if (pRegionID && container$.length > 0) {
                container$.addClass(pRegionID);
                // the container watch catches breakpoint/width changes — the per-item
                // watches are added in drawItemRegion as cols come and go
                gridResizeObserver.observe(container$[0]);
                utils.loader.start(loaderSel);
                // this default json is used if something is missing in config
                const stdConfigJSON = {
                    footprint: true,
                    isSortable: false,
                    sizeCorrection: utils.getCssVarInPx("--bida-container-item-margin"),
                    colSpan: 12,
                    itemClasses: "",
                    height: 400,
                    refresh: 0,
                    backColor: null,
                    color: null,
                    boxShadow: null,
                    optionsLink: {
                        // default: the APEX theme's button background — a var()
                        // reference; where the token is undefined the declaration
                        // degrades gracefully to transparent (as a null default did)
                        backColor: "var(--a-button-background-color)",
                        color: "inherit",
                        icon: "fa-link"
                    },
                    optionsLinkTop: {
                        // same theme-button default as optionsLink (see above)
                        backColor: "var(--a-button-background-color)",
                        color: null,
                        icon: "fa-link"
                    },
                    title: {
                        backColor: null,
                        color: null,
                        icon: null
                    }
                };
                // default purify js - sanitizer options
                const stdSanitizerConfigJSON = {
                    ALLOWED_ATTR: [
                        "align",
                        "alt",
                        "autocomplete",
                        "autoplay",
                        "border",
                        "cellpadding",
                        "cellspacing",
                        "charset",
                        "class",
                        "colspan",
                        "dir",
                        "height",
                        "href",
                        "id",
                        "lang",
                        "name",
                        "rel",
                        "required",
                        "rowspan",
                        "src",
                        "style",
                        "summary",
                        "tabindex",
                        "target",
                        "title",
                        "type",
                        "value",
                        "width"
                    ],
                    ALLOWED_TAGS: [
                        "a",
                        "address",
                        "b",
                        "blockquote",
                        "br",
                        "caption",
                        "code",
                        "dd",
                        "div",
                        "dl",
                        "dt",
                        "em",
                        "figcaption",
                        "figure",
                        "h1",
                        "h2",
                        "h3",
                        "h4",
                        "h5",
                        "h6",
                        "hr",
                        "i",
                        "img",
                        "label",
                        "li",
                        "ol",
                        "p",
                        "pre",
                        "s",
                        "span",
                        "strike",
                        "strong",
                        "sub",
                        "sup",
                        "table",
                        "tbody",
                        "td",
                        "th",
                        "thead",
                        "tr",
                        "u",
                        "ul"
                    ]
                };

                // ---------------------------------------------------------------------------
                // function to get data from APEX
                // ---------------------------------------------------------------------------
                const getData = (pDefaultConfig, pIsRefresh) => {
                    if (pIsRefresh) {
                        utils.loader.start(loaderSel);
                        asyncAjaxReference += 1;
                    }
                    const submitItems = pDefaultConfig.items2Submit,
                        onSyncError = (pData) => {
                            container$
                                .empty()
                                .addClass("bida-container-nodat");
                            utils.errorMessage.show(containerIDSel, pDefaultConfig.errorMessage);
                            utils.loader.stop(loaderSel);
                            if (pData.responseText) {
                                utils.logError({
                                    fct: "getData",
                                    msg: pData.responseText
                                });
                            }
                        };
                    // call APEX server
                    apex.server.plugin(
                        pAjaxID,
                        {
                            pageItems: submitItems,
                            x01: "items"
                        },
                        {
                            success: (pData) => {
                                drawGridItems(pData, pDefaultConfig);
                                if (pIsRefresh) {
                                    container$.trigger("refreshed");
                                }
                            },
                            error: (pJqXHR, pTextStatus) => {
                                // navigation-abort guard: an aborted request (browser
                                // navigating away) is not a genuine failure — suppress
                                // the region error message (foundation helper)
                                if (utils.isNavigationAbort(pJqXHR, pTextStatus)) {
                                    utils.logInfo({
                                        fct: "getData",
                                        msg: "AJAX request canceled due to page navigation — error display suppressed"
                                    });
                                    return;
                                }
                                onSyncError(pJqXHR);
                                if (pIsRefresh) {
                                    container$.trigger("refreshed");
                                }
                            },
                            dataType: "json"
                        }
                    );
                };
                // draw grid container and get data to init dashboard
                // merge main config
                const configJSON = utils.jsonSaveExtend(stdConfigJSON, pDefaultConfigJSON);
                // feature keywords (the region's Features attribute, ":"-separated):
                // "sanitizer" re-activates the DOMPurify gate inside
                // escapeOrSanitizeHTML, "inlineimagesdownload" the Unleash-RTE
                // image resolution, "note" the note editor
                let featureArr;
                if (utils.isDefinedAndNotNull(pAdvancedFeatures)) {
                    featureArr = pAdvancedFeatures.split(":");
                }
                configJSON.features = [];
                if (featureArr && featureArr.length > 0) {
                    configJSON.features = featureArr;
                }
                // merge the region config for each item family — the element's
                // internal DEFAULTS are the standard defaults now; the region
                // config only adds what the app author set. A null region
                // config merges to an empty object (jsonSaveExtend uses
                // $.extend), so every family key below is always an object
                configJSON.d3JSchart = utils.jsonSaveExtend({}, pChartConfigJSON);
                configJSON.table = utils.jsonSaveExtend({}, pTableConfigJSON);
                // merge config for sanitizer if feature is activated
                if ($.inArray("sanitizer", configJSON.features) > -1) {
                    configJSON.purifyOptions = utils.jsonSaveExtend(stdSanitizerConfigJSON, pPurifyOptions);
                } else {
                    configJSON.purifyOptions = null;
                }
                configJSON.mapOptions = utils.jsonSaveExtend({}, pMapOptions);
                configJSON.clockOptions = utils.jsonSaveExtend({}, pClockOptions);
                configJSON.calendarOptions = utils.jsonSaveExtend({}, pCalendarOptions);
                configJSON.noDataMessage = pNoDataMsg;
                configJSON.errorMessage = pErrMsg;
                configJSON.items2Submit = pItems2Submit;
                configJSON.items2SubmitImg = pItems2SubmitImg;
                utils.logInfo({
                    fct: "initialize",
                    finalConfigJSON: configJSON
                });
                // keep scrollPosition
                $(document).on("scroll touchmove", () => {
                    keepScroll = $(document).scrollTop();
                });
                // get data and draw
                getData(configJSON);
                // try to bind APEX refresh event if "APEX" exists
                try {
                    if (pRegionIDRefresh) {
                        // legacy refresh path — keeps working on APEX 21.1 (no
                        // apex.region API) and for manual apexrefresh triggers
                        $(loaderSel).bind("apexrefresh", () => {
                            utils.logInfo({
                                fct: "initialize",
                                msg: "Refresh event was fired"
                            });
                            getData(configJSON, true);
                        });
                        // APEX region API (21.2+): register the region
                        // implementation — apex.region(pRegionIDRefresh).refresh()
                        // routes here directly. pRegionIDRefresh is the region
                        // static ID (the APEX region element's DOM id). The DA
                        // framework takes either the registered refresh or the
                        // legacy apexrefresh path — never both, so there is no
                        // double refresh; the binding above stays as the 21.1
                        // fallback
                        if (typeof apex.region !== "undefined" && typeof apex.region.create === "function") {
                            apex.region.create(pRegionIDRefresh, {
                                type: window.RoWe.bida.featureDetails.name,
                                refresh: () => {
                                    utils.logInfo({
                                        fct: "initialize",
                                        msg: "Refresh event was fired"
                                    });
                                    getData(configJSON, true);
                                },
                                focus: () => {
                                    // keyboard focus goes to the first focusable
                                    // item (sortable items carry tabindex=0),
                                    // otherwise the region is scrolled into view
                                    const firstFocusable$ = container$.find("[tabindex]").first();
                                    if (firstFocusable$.length) {
                                        firstFocusable$[0].focus();
                                    } else if (container$.length) {
                                        container$[0].scrollIntoView({ behavior: "smooth", block: "start" });
                                    }
                                },
                                // refresh one item by its item-id attribute — the
                                // app author controls itemID through the AJAX
                                // payload (the engine stamps every col with
                                // item-id=<itemID>). Only async items carry an
                                // itemrefresh handler — for sync items the
                                // trigger is a no-op by design (their data is
                                // part of the region payload, nothing to re-fetch)
                                refreshItem: (pItemID) => {
                                    const itemCol$ = container$.children("[item-id]")
                                        .filter((i, col) => col.getAttribute("item-id") === String(pItemID));
                                    if (itemCol$.length === 0) {
                                        utils.logWarn({
                                            fct: "initialize",
                                            msg: `No item with item-id "${pItemID}" found in region ${pRegionIDRefresh}`
                                        });
                                    } else {
                                        itemCol$.trigger("itemrefresh");
                                    }
                                },
                                // delegate to the drag control holder — drawGridItems
                                // re-points it at the current render's closures
                                enableSort: () => {
                                    if (typeof dragControl.enable === "function") {
                                        dragControl.enable();
                                    } else {
                                        utils.logWarn({
                                            fct: "initialize",
                                            msg: "enableSort was called before the first render"
                                        });
                                    }
                                },
                                disableSort: () => {
                                    if (typeof dragControl.disable === "function") {
                                        dragControl.disable();
                                    } else {
                                        utils.logWarn({
                                            fct: "initialize",
                                            msg: "disableSort was called before the first render"
                                        });
                                    }
                                },
                                // current item order as an array of item-id
                                // strings (DOM order) — the same list the
                                // "sortorder" event passes on drop (there as a
                                // ":"-joined string; arr.join(":") reproduces
                                // the event payload). Pure getter: reads the
                                // DOM, works whether or not sorting is enabled
                                getSortorder: () => {
                                    const arr = [];

                                    container$.find(".bida-container-item").each((i, item) => {
                                        arr.push($(item).attr("item-id"));
                                    });
                                    return arr;
                                }
                            });
                        }
                    } else {
                        utils.logError({
                            fct: "initialize",
                            msg: "Can't bind refresh event because Refresh Region ID is missing"
                        });
                    }
                } catch (e) {
                    utils.logError({
                        fct: "initialize",
                        msg: "Can't bind refresh event on",
                        err: e
                    });
                }
                // Used to set a refresh via json configuration
                if (configJSON.refresh > 0) {
                    const bidaRefresh = setInterval(() => {
                        // re-query — container$ is captured once and keeps its length
                        // even after the region has been removed from the DOM
                        if ($(containerIDSel).length === 0) {
                            clearInterval(bidaRefresh);
                        } else {
                            utils.logInfo({
                                fct: "initialize",
                                msg: "Refresh by time was fired"
                            });
                            getData(configJSON, true);
                        }
                    }, configJSON.refresh * 1000);
                }
            } else {
                utils.logError({
                    fct: "initialize",
                    msg: "Can't find pRegionID: " + pRegionID
                });
            }
            // ---------------------------------------------------------------------------
            // Used to draw chart columns
            // ---------------------------------------------------------------------------
            const drawGridItems = (pAjaxResponse, pDefaultConfig) => {
                utils.logInfo({
                    fct: "drawGridItems",
                    ajaxResponse: pAjaxResponse
                });
                // Stage 1 reconciliation: container and col divs persist across
                // refreshes — items are updated in place instead of destroyed and
                // recreated. What container$.empty() used to guarantee is now enforced
                // explicitly: transient status messages are removed (printDOMMessage
                // appends without clearing) and surplus col divs are removed when the
                // payload shrinks (below).
                container$.children(".dom-info-message").remove();
                // remove sortable handlers bound by the previous render —
                // without this every refresh would stack another set of handlers on the
                // persistent loader element
                $(loaderSel).off("sortableOn").off("sortableOff");
                // reset all timers
                if (timers.outerItemIntervals && timers.outerItemIntervals.length > 0) {
                    $.each(timers.outerItemIntervals, (i, d) => {
                        clearInterval(d);
                    });
                }
                timers.outerItemIntervals = [];
                if (timers.innerItemsIntervals) {
                    $.each(timers.innerItemsIntervals, (key, val) => {
                        clearInterval(val);
                    });
                }
                timers.innerItemsIntervals = {};
                if (timers.d3Timer && timers.d3Timer.length > 0) {
                    $.each(timers.d3Timer, (i, d) => {
                        d.stop();
                    });
                }
                timers.d3Timer = [];
                // check data and define grid cols
                if (pAjaxResponse.items && pAjaxResponse.items.length > 0) {
                    container$.removeClass("bida-container-nodat");
                    // for each grid item
                    $.each(pAjaxResponse.items, (idx, ajaxItems) => {
                        let itemWidth = pDefaultConfig.colSpan;
                        if (ajaxItems.colSpan) {
                            itemWidth = ajaxItems.colSpan;
                        }
                        // draw each chart in a col
                        drawItemRegion(idx, itemWidth, container$, ajaxItems, pDefaultConfig);
                    });
                    // reconciliation: remove surplus col divs when the payload has fewer
                    // items than the previous render — removal fires each element's
                    // disconnectedCallback (base teardown: timers, observers, visibility)
                    container$.children(".bida-container-item").each(function (i) {
                        if (i >= pAjaxResponse.items.length) {
                            // drop the observer watch first — a removed col would
                            // otherwise stay observed for the region's lifetime
                            gridResizeObserver.unobserve(this);
                            $(this).remove();
                        }
                    });
                    if (pDefaultConfig.footprint) {
                        addCFooter(container$);
                    }
                    // quantize the new/changed item heights into row spans — the grid
                    // reflows natively; updateGridRowSpans also restores the scroll
                    // position, like the async refresh path
                    updateGridRowSpans();
                    // drag & drop — NATIVE Pointer-Events engine (js/drag.js,
                    // since 26.12.15), replacing SortableJS: the engine breaks
                    // the swap-chase oscillation ("items bounce back and forth")
                    // by design — commits are evaluated only on real pointer
                    // movement (commitDistance debounce) and only when the pointer
                    // penetrated the target's inner zone (penetration hysteresis);
                    // the dragged item follows the pointer via transform (no reflow
                    // while in flight), neighbours shift deterministically from the
                    // grid's auto-placement. The instance persists per region (it
                    // queries the DOM at drag start — no item caching), and the
                    // grid reflows natively while dragging
                    const dragOptions = {
                        // drag in progress: pause the RO-driven span recomputation
                        // (gridDragActive) — spans are re-quantized once on end.
                        // The engine toggles .bida-container--dragging + the ghost
                        // class itself (pointer-inert children — css/grid.css)
                        onStart: () => {
                            gridDragActive = true;
                        },
                        onEnd: () => {
                            gridDragActive = false;
                            updateGridRowSpans();
                        },
                        onUpdate: () => {
                            // trigger event to region with new item order —
                            // payload contract: ":"-joined item-ids (apps/DA bind
                            // the "sortorder" event)
                            const arr = [];

                            container$.find(".bida-container-item").each((i, item) => {
                                const orderID = $(item).attr("item-id");

                                arr.push(orderID);
                            });
                            utils.logInfo({
                                fct: "drawGridItems",
                                sortInfo: arr
                            });
                            container$.trigger("sortorder", arr.join(":"));
                        }
                    };
                    // used to set drag on load or by trigger
                    if (pDefaultConfig.isSortable && !dragInstance) {
                        dragInstance = window.RoWe.bida.drag(container$[0], dragOptions);
                    } else if (!pDefaultConfig.isSortable && dragInstance) {
                        dragInstance.destroy();
                        dragInstance = null;
                    }
                    // re-point the drag control holder at the current render's
                    // closures — the region API (apex.region(...).enableSort/disableSort)
                    // delegates through this holder
                    dragControl.enable = () => {
                        utils.logInfo({
                            fct: "drawGridItems",
                            msg: "sortable on"
                        });
                        if (!dragInstance) {
                            dragInstance = window.RoWe.bida.drag(container$[0], dragOptions);
                        }
                        dragInstance.enable();
                    };
                    dragControl.disable = () => {
                        utils.logInfo({
                            fct: "drawGridItems",
                            msg: "sortable off"
                        });
                        // guard — the drag engine may never have been initialized
                        // (isSortable false)
                        if (dragInstance) {
                            dragInstance.disable();
                        }
                    };
                    // legacy trigger events — deprecated in favour of the region API;
                    // the handlers keep working and point at the replacement
                    $(loaderSel).on("sortableOn", () => {
                        utils.logWarn({
                            fct: "drawGridItems",
                            msg: 'Trigger "sortableOn" is deprecated — use apex.region(...).enableSort() instead'
                        });
                        dragControl.enable();
                    });
                    $(loaderSel).on("sortableOff", () => {
                        utils.logWarn({
                            fct: "drawGridItems",
                            msg: 'Trigger "sortableOff" is deprecated — use apex.region(...).disableSort() instead'
                        });
                        dragControl.disable();
                    });
                } else {
                    // if no data found draw no data message
                    container$.addClass("bida-container-nodat");
                    // reconciliation: an empty payload must reproduce the old empty()
                    // semantics — remove the col divs and footer of the previous render
                    container$.children(".bida-container-item").remove();
                    container$.children(".bida-c-footer").remove();
                    utils.noDataMessage.show(container$, pDefaultConfig.noDataMessage);
                }
                utils.loader.stop(loaderSel);
                container$.trigger("rendered");
                utils.logInfo({
                    fct: "drawGridItems",
                    msg: "Material BI Dashboard rendering finished"
                });
            };
            // ---------------------------------------------------------------------------
            // Used to draw one item column
            // ---------------------------------------------------------------------------
            const drawItemRegion = (pItemIdx, pItemWidth, pParent, pAjaxItems, pDefaultConfig) => {
                // create new object of data
                const thisAjaxItems = utils.jsonSaveExtend(null, pAjaxItems),
                    itemRegionID = pRegionID + "--" + pItemIdx,
                    itemRegionIDSel = "#" + itemRegionID,
                    // calc item height (currently min height)
                    itemHeight = (pAjaxItems.height || pDefaultConfig.height) - (pAjaxItems.sizeCorrection || pDefaultConfig.sizeCorrection);
                // Stage 1 reconciliation: reuse the col div of the previous render — the
                // web component inside keeps its identity (no lifecycle churn, no layout
                // jump); create only when missing (first render or item count growth).
                // Existing col divs are never re-appended: moving a connected custom
                // element fires disconnected/connected reactions and would tear the
                // element down (DOM order therefore follows the previous render).
                let col$ = $(itemRegionIDSel);
                const isNewCol = col$.length === 0;
                if (isNewCol) {
                    col$ = $("<div></div>").attr("id", itemRegionID);
                }
                // update the col chrome — dynamic classes (width, itemID, itemClasses)
                // are replaced, not accumulated, so a reused col mirrors a fresh one
                const dynamicClasses = ["bida-container-item--width" + pItemWidth];
                if (utils.isDefinedAndNotNull(pAjaxItems.itemID)) {
                    dynamicClasses.push(pRegionIDRefresh + "--" + pAjaxItems.itemID);
                }
                const extraClasses = pAjaxItems.itemClasses || pDefaultConfig.itemClasses;
                if (extraClasses) {
                    $.each(String(extraClasses).trim().split(/\s+/), (i, cls) => {
                        if (cls) {
                            dynamicClasses.push(cls);
                        }
                    });
                }
                const prevDynamicClasses = col$.data("bidaDynamicClasses");
                if (prevDynamicClasses) {
                    col$.removeClass(prevDynamicClasses);
                }
                col$
                    .addClass("bida-container-item")
                    .addClass(pRegionID + "-item")
                    .addClass(dynamicClasses.join(" "))
                    .css("min-height", itemHeight)
                    .css("background-color", pAjaxItems.backColor || pDefaultConfig.backColor)
                    .css("color", pAjaxItems.color || pDefaultConfig.color)
                    .css("box-shadow", pAjaxItems.boxShadow || pDefaultConfig.boxShadow)
                    .attr("item-id", pAjaxItems.itemID);
                col$.data("bidaDynamicClasses", dynamicClasses.join(" "));
                // sortable items stay focusable — the region focus() lands on the
                // first [tabindex] child; the drag engine (js/drag.js) reorders
                // them with the arrow keys while sorting is enabled (RTL-aware)
                if (pDefaultConfig.isSortable) {
                    col$.attr("tabindex", 0);
                } else {
                    col$.removeAttr("tabindex");
                }
                if (isNewCol) {
                    pParent.append(col$);
                    // watch the new col for content growth (row-span updates)
                    gridResizeObserver.observe(col$[0]);
                }
                // prepare col content and draw items itself
                prepareItemContent(pItemIdx, itemHeight, itemRegionIDSel, thisAjaxItems, pDefaultConfig);
                const isAsync = setObjectParameter(pAjaxItems.isAsync, false, true);

                // Used to set a refresh of the item
                // off first — a reused col div would otherwise stack another handler
                // on every region refresh (a fresh div never had one)
                col$.off("itemrefresh");
                if (pLoadingMethod === "A" && isAsync) {
                    col$.on("itemrefresh", () => {
                        // clear item data to set loading of data
                        pAjaxItems.itemData = null;
                        prepareItemContent(pItemIdx, itemHeight, itemRegionIDSel, pAjaxItems, pDefaultConfig, true);
                    });
                    if (pAjaxItems.refresh > 0) {
                        const itemTimer = setInterval(() => {
                            if ($(itemRegionIDSel).length === 0) {
                                clearInterval(itemTimer);
                            } else {
                                // clear item data to set loading of data
                                pAjaxItems.itemData = null;
                                prepareItemContent(pItemIdx, itemHeight, itemRegionIDSel, pAjaxItems, pDefaultConfig, true);
                            }
                        }, pAjaxItems.refresh * 1000);
                        timers.outerItemIntervals.push(itemTimer);
                    }
                }
            };
            // ---------------------------------------------------------------------------
            // Used to handle loading method, draw title and handle region height
            // ---------------------------------------------------------------------------
            const prepareItemContent = (pItemIdx, pItemHeight, pItemSel, pAjaxItems, pDefaultConfig, pIsRefresh) => {
                const div$ = $(pItemSel),
                    loaderWaitTime = 100;
                let itemHeight = pItemHeight;
                const addLoader = () => {
                    // workaround to fix wrong loader position
                    setTimeout(() => {
                        utils.loader.start(pItemSel);
                    }, loaderWaitTime);
                };
                const stopLoader = () => {
                    utils.loader.stop(pItemSel);
                    // workaround if ajax is faster then wait of loader to fix wrong loader position
                    setTimeout(() => {
                        utils.loader.stop(pItemSel);
                    }, loaderWaitTime);
                };
                const isAsync = setObjectParameter(pAjaxItems.isAsync, false, true);
                // if item data is empty and async mode is on then load data async for the item
                if (pIsRefresh || (pLoadingMethod === "A" && isAsync)) {
                    if (utils.isDefinedAndNotNull(pAjaxItems.itemID)) {
                        const submitItems = pDefaultConfig.items2Submit;
                        // what to do when async data load is successful
                        const onAsyncSuccess = (pAsyncAjaxItems) => {
                            // merge sync json data with async json data if something is missing
                            const newAsyncAjaxItems = utils.jsonSaveExtend(pAjaxItems, pAsyncAjaxItems);
                            // Stage 1 reconciliation: no div$.empty() here — the col div
                            // (and its web component) persists; drawItemRegionContent
                            // type-checks and the adapters update the existing element
                            // in place instead of destroying and recreating it
                            // add item id to item div
                            if (utils.isDefinedAndNotNull(newAsyncAjaxItems.itemID)) {
                                div$.attr("item-id", newAsyncAjaxItems.itemID);
                            }
                            // set region height if height has changed
                            itemHeight = (newAsyncAjaxItems.height || pDefaultConfig.height) - (newAsyncAjaxItems.sizeCorrection || pDefaultConfig.sizeCorrection);
                            // draw region content
                            div$.css("min-height", itemHeight);
                            drawItemRegionContent(pItemIdx, pItemSel, itemHeight, newAsyncAjaxItems, pDefaultConfig);
                            stopLoader();
                            // update grid row spans if layout changed
                            updateGridRowSpans();
                        };
                        // what to do when async data load has an error
                        const onAsyncError = (pJqXHR, pTextStatus) => {
                            // navigation-abort guard: an aborted request (browser
                            // navigating away) is not a genuine failure — suppress
                            // the item error/no-data message (foundation helper)
                            if (utils.isNavigationAbort(pJqXHR, pTextStatus)) {
                                utils.logInfo({
                                    fct: "prepareItemContent",
                                    msg: "AJAX request canceled due to page navigation — error display suppressed"
                                });
                                return;
                            }
                            if (pJqXHR.status === 404) {
                                showItemNoDataMessage(pItemSel, pDefaultConfig.noDataMessage);
                            } else {
                                showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                                utils.logError({
                                    fct: "prepareItemContent",
                                    msg: "Error occurred in PL/SQL Block for async Loading of Data",
                                    data: pJqXHR
                                });
                            }
                            stopLoader();
                            // update grid row spans if layout changed
                            updateGridRowSpans();
                        };
                        addLoader();
                        apex.server.plugin(
                            pAjaxID,
                            {
                                pageItems: submitItems,
                                x01: "itemData",
                                x02: pAjaxItems.itemID,
                                x04: asyncAjaxReference
                            },
                            {
                                success: (pData, pMethod, pRequest) => {
                                    utils.logInfo({
                                        fct: "prepareItemContent",
                                        asyncAjaxReference: asyncAjaxReference,
                                        pData: pData
                                    });
                                    if (parseInt(pRequest.getResponseHeader("ajax-reference"), 10) === asyncAjaxReference) {
                                        onAsyncSuccess(pData);
                                    } else {
                                        utils.logInfo({
                                            fct: "prepareItemContent",
                                            msg: "Expired Async AJAX Call returned.",
                                            pData: pData
                                        });
                                    }
                                },
                                error: (pJqXHR, pTextStatus) => {
                                    onAsyncError(pJqXHR, pTextStatus);
                                },
                                dataType: "json"
                            }
                        );
                    } else {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                        utils.logError({
                            fct: "prepareItemContent",
                            msg: "itemID missing in JSON for async load!"
                        });
                    }
                } else {
                    // draw content for sync items
                    drawItemRegionContent(pItemIdx, pItemSel, itemHeight, pAjaxItems, pDefaultConfig);
                    // update grid row spans if layout changed
                    updateGridRowSpans();
                }
            };
            // ---------------------------------------------------------------------------
            // Mirror the payload's frame fields onto the element's frame
            // attributes — set-or-remove: a dropped payload key removes the
            // attribute and the element drops the frame node (reconciliation:
            // the payload is the single source of truth). The engine resolves
            // the value precedence (item -> region -> std defaults) and runs
            // every HTML-bearing field through the escape/sanitize gate BEFORE
            // the attribute is set — the element renders as-is. The element
            // owns the frame now (BidaItemElement._renderItemFrame); this is
            // the engine half of that contract.
            // ---------------------------------------------------------------------------
            const applyItemFrameAttributes = (pItemElement, pAjaxItems, pDefaultConfig, pIsSafeItem) => {
                // title — HTML-bearing, gated; colors/icon resolve item -> region
                const titleContent = utils.isDefinedAndNotNull(pAjaxItems.title)
                    ? escapeOrSanitizeHTML(pAjaxItems.title, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape)
                    : undefined;
                setItemFrameAttribute(pItemElement, "item-title", titleContent);
                setItemFrameAttribute(pItemElement, "item-title-back-color", pAjaxItems.titleBackColor || pDefaultConfig.title.backColor);
                setItemFrameAttribute(pItemElement, "item-title-color", pAjaxItems.titleColor || pDefaultConfig.title.color);
                setItemFrameAttribute(pItemElement, "item-title-icon", pAjaxItems.titleIcon || pDefaultConfig.title.icon);
                setItemFrameAttribute(pItemElement, "item-title-icon-color", pAjaxItems.titleIconColor || pDefaultConfig.title.iconColor);
                // subtexts — HTML-bearing, gated
                setItemFrameAttribute(pItemElement, "item-subtext-1", utils.isDefinedAndNotNull(pAjaxItems.subText1)
                    ? escapeOrSanitizeHTML(pAjaxItems.subText1, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape)
                    : undefined);
                setItemFrameAttribute(pItemElement, "item-subtext-2", utils.isDefinedAndNotNull(pAjaxItems.subText2)
                    ? escapeOrSanitizeHTML(pAjaxItems.subText2, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape)
                    : undefined);
                // options link (bottom) — the href is a plain URL (NOT HTML-gated);
                // the href drives the whole link group: no href -> every attribute
                // of the group is removed so no stale icon/color survives a dropped
                // config (the harness "Toggle item chrome" exercises this)
                const optionsLinkHref = pAjaxItems.optionsLink;
                setItemFrameAttribute(pItemElement, "item-options-link", optionsLinkHref);
                setItemFrameAttribute(pItemElement, "item-options-link-back-color", utils.isDefinedAndNotNull(optionsLinkHref)
                    ? (pAjaxItems.optionsLinkBackColor || pDefaultConfig.optionsLink.backColor)
                    : undefined);
                setItemFrameAttribute(pItemElement, "item-options-link-color", utils.isDefinedAndNotNull(optionsLinkHref)
                    ? (pAjaxItems.optionsLinkColor || pDefaultConfig.optionsLink.color)
                    : undefined);
                setItemFrameAttribute(pItemElement, "item-options-link-icon", utils.isDefinedAndNotNull(optionsLinkHref)
                    ? (pAjaxItems.optionsLinkIcon || pDefaultConfig.optionsLink.icon)
                    : undefined);
                // options link (top) — same group semantics
                const optionsLinkTopHref = pAjaxItems.optionsLinkTop;
                setItemFrameAttribute(pItemElement, "item-options-link-top", optionsLinkTopHref);
                setItemFrameAttribute(pItemElement, "item-options-link-top-back-color", utils.isDefinedAndNotNull(optionsLinkTopHref)
                    ? (pAjaxItems.optionsLinkTopBackColor || pDefaultConfig.optionsLinkTop.backColor)
                    : undefined);
                setItemFrameAttribute(pItemElement, "item-options-link-top-color", utils.isDefinedAndNotNull(optionsLinkTopHref)
                    ? (pAjaxItems.optionsLinkTopColor || pDefaultConfig.optionsLinkTop.color)
                    : undefined);
                setItemFrameAttribute(pItemElement, "item-options-link-top-icon", utils.isDefinedAndNotNull(optionsLinkTopHref)
                    ? (pAjaxItems.optionsLinkTopIcon || pDefaultConfig.optionsLinkTop.icon)
                    : undefined);
            };
            // ---------------------------------------------------------------------------
            // Used to draw one item column content
            // ---------------------------------------------------------------------------
            const drawItemRegionContent = (pItemIdx, pItemSel, pItemHeight, pAjaxItems, pDefaultConfig) => {
                const div$ = $(pItemSel);
                let itemConfig;
                if (pAjaxItems.itemConfig) {
                    itemConfig = pAjaxItems.itemConfig;
                } else {
                    itemConfig = {};
                }
                const marked = setObjectParameter(pAjaxItems.isMarked, false, true);
                div$.removeClass("bida-container-item-marked");
                if (marked) {
                    div$.addClass("bida-container-item-marked");
                }
                // ---------------------------------------------------------------------------
                // Stage 1 reconciliation: col divs persist across refreshes, so the
                // item state must mirror the payload instead of being wiped by
                // container$.empty():
                // - the item type changed (or appeared/disappeared) → remove the
                //   old item element from the col div, this render draws a fresh
                //   one ("check if the type still matches: update in place,
                //   otherwise replace") — the element owns frame + content, so a
                //   type change rebuilds both
                // - the element-internal error/no-data state is cleared (the
                //   branches below re-derive it from the payload)
                // ---------------------------------------------------------------------------
                const nextType = utils.isDefinedAndNotNull(pAjaxItems.itemType) ? String(pAjaxItems.itemType) : null;
                if (div$.attr("data-bida-item-type") !== nextType) {
                    const oldItemElement = findItemElement(div$);
                    if (oldItemElement) {
                        oldItemElement.remove();
                    }
                    if (nextType) {
                        div$.attr("data-bida-item-type", nextType);
                    } else {
                        div$.removeAttr("data-bida-item-type");
                    }
                }
                // check item type and call subfunctions that draw item types
                if (utils.isDefinedAndNotNull(pAjaxItems.itemType)) {
                    let oversize = false;
                    if (utils.isDefinedAndNotNull(pAjaxItems.oversize)) {
                        oversize = setObjectParameter(pAjaxItems.oversize, false, true);
                    }
                    let isSafeItem = false;
                    if (utils.isDefinedAndNotNull(pAjaxItems.noSanitize)) {
                        isSafeItem = setObjectParameter(pAjaxItems.noSanitize, false, true);
                    }
                    // clear the element-internal error/no-data state from the previous
                    // render — the branches below re-derive it from the payload; this must
                    // happen BEFORE the type switch (the error branches set a fresh flag
                    // during the switch, clearing afterwards would wipe the new state).
                    // The engine does not draw the frame anymore — the element owns it
                    // (BidaItemElement._renderItemFrame); the frame attributes are applied
                    // after the switch, once the element exists
                    const existingItemElement = findItemElement(pItemSel);
                    if (existingItemElement) {
                        existingItemElement.clearStateMessage();
                    }
                    // the engine passes the FULL height (height - sizeCorrection) as the
                    // element's item-height; the element subtracts its own frame nodes
                    // (BidaItemElement._contentHeight) — the legacy getInnerHeight
                    // arithmetic lives there now
                    // when itemData is not set then no data found
                    if (utils.isDefinedAndNotNull(pAjaxItems.itemData) || pAjaxItems.itemType === "calendar" || pAjaxItems.itemType === "note" || pAjaxItems.itemType === "clock") {
                        utils.logInfo({
                            fct: "drawItemRegionContent",
                            msg: "Render Item " + pAjaxItems.itemType + "(" + pAjaxItems.title + ")"
                        });
                        // check for item type and call handlers for this type
                        switch (pAjaxItems.itemType) {
                            case "chart":
                                // prepare chartData maybe make a different function for this
                                if (pAjaxItems.itemData) {
                                    drawChart(pItemSel, pItemHeight, itemConfig, pAjaxItems.itemData, pDefaultConfig, isSafeItem);
                                } else {
                                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                                    utils.logError({
                                        fct: "drawItemRegionContent",
                                        msg: "itemData is missing in JSON"
                                    });
                                }
                                break;
                            case "calendarheatmap":
                                // prepare chartData maybe make a different function for this
                                if (pAjaxItems.itemData) {
                                    drawCalendarHeatmap(pItemSel, pItemHeight, itemConfig, pAjaxItems.itemData, pDefaultConfig, isSafeItem);
                                } else {
                                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                                    utils.logError({
                                        fct: "drawItemRegionContent",
                                        msg: "itemData is missing in JSON"
                                    });
                                }
                                break;
                            case "html":
                                drawHTML(pItemSel, pItemHeight, pAjaxItems.itemData, pAjaxItems.itemID, pDefaultConfig, oversize, isSafeItem);
                                break;
                            case "card":
                                drawCard(pItemIdx, pItemHeight, pItemSel, pAjaxItems.itemData, pDefaultConfig, oversize, isSafeItem);
                                break;
                            case "badge":
                                drawBadges(pItemIdx, pItemHeight, pItemSel, pAjaxItems.itemData, pDefaultConfig, isSafeItem);
                                break;
                            case "list":
                                drawList(pItemSel, pItemHeight, pAjaxItems.itemData, pDefaultConfig, oversize, isSafeItem);
                                break;
                            case "table":
                                drawTable(pItemSel, pItemHeight, pAjaxItems.itemData, pDefaultConfig, oversize, isSafeItem);
                                break;
                            case "map":
                                drawD3Map(pItemSel, pItemHeight, pAjaxItems.itemData, itemConfig, pDefaultConfig, isSafeItem);
                                break;
                            case "clock":
                                drawClock(pItemSel, pItemHeight, pAjaxItems.itemData, itemConfig, pDefaultConfig);
                                break;
                            case "calendar":
                                drawCalendar(pItemSel, pItemHeight, pAjaxItems.itemData, itemConfig, pDefaultConfig, oversize, isSafeItem);
                                break;
                            case "note":
                                if ($.inArray("note", pDefaultConfig.features || []) > -1) {
                                    drawNoteEditor(pAjaxItems.itemID, pItemSel, pItemHeight, pAjaxItems.itemData, pDefaultConfig, isSafeItem);
                                } else {
                                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                                    utils.logError({
                                        fct: "drawItemRegionContent",
                                        msg: "Feature - Editor is not activated."
                                    });
                                }
                                break;
                            default:
                                showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                                utils.logError({
                                    fct: "drawItemRegionContent",
                                    msg: "itemType not found (chart, calendarheatmap, html, card, badge, list, table, map, clock, calendar, note)"
                                });
                        }
                    } else {
                        showItemNoDataMessage(pItemSel, pDefaultConfig.noDataMessage);
                    }
                    // mirror the payload's frame fields onto the element frame
                    // attributes (set-or-remove — a dropped key removes the
                    // attribute and the element drops the frame node). Only when
                    // the element exists: unknown types have no element, their
                    // frame fields are dropped (accepted)
                    const itemElement = findItemElement(pItemSel);
                    if (itemElement) {
                        applyItemFrameAttributes(itemElement, pAjaxItems, pDefaultConfig, isSafeItem);
                    }
                } else {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawItemRegionContent",
                        msg: "itemType is missing in JSON"
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // helper: resolve Unleash-RTE image placeholders (img[alt*="aih#"]) in an
            // html string — the host call (apex.server.pluginUrl) stays here in the
            // engine, so the <rw-bida-item-html> web component never touches host APIs
            // ---------------------------------------------------------------------------
            const resolveURteImages = (pContent, pDefaultConfig, pItemID) => {
                // option to show images that where put into html with unleash rte
                // plugin — gated by the "inlineimagesdownload" feature keyword
                if ($.inArray("inlineimagesdownload", pDefaultConfig.features || []) === -1) {
                    return pContent;
                }
                const tmp$ = $("<div></div>").html(pContent);
                const imgItems = tmp$.find('img[alt*="aih#"]');
                $.each(imgItems, (idx, imgItem) => {
                    let pk = imgItem.title;
                    if (!pk) {
                        pk = imgItem.alt.split("aih##")[1];
                    }
                    if (pk) {
                        utils.logInfo({
                            fct: "resolveURteImages",
                            pItemID: pItemID,
                            pk: pk
                        });
                        const submitItems = pDefaultConfig.items2SubmitImg,
                            imgSRC = apex.server.pluginUrl(pAjaxID, {
                                x01: "imageDownload",
                                x02: pItemID,
                                x03: pk,
                                pageItems: submitItems
                            });
                        imgItem.src = imgSRC;
                        $(imgItem).addClass("bida-item-urte-img");
                        // the "aih#..." alt is a machine placeholder — mark the image decorative once its src is resolved
                        $(imgItem).attr("alt", "");
                    }
                });
                return tmp$.html();
            };
            // ---------------------------------------------------------------------------
            // helper: normalize the legacy html itemData shapes (plain html string |
            // array of {html, duration} slides) into the canonical slide array the
            // <rw-bida-item-html> element expects — every html field runs through the
            // escape/sanitize gate here in the engine, so the element renders as-is
            // ---------------------------------------------------------------------------
            const normalizeHtmlSlides = (pItemData, pDefaultConfig, pIsSafeItem, pItemID) => {
                const gateHTML = (pValue) => resolveURteImages(escapeOrSanitizeHTML(pValue, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape), pDefaultConfig, pItemID);
                if (Array.isArray(pItemData)) {
                    return pItemData.map((slide) => (slide && typeof slide === "object" ? Object.assign({}, slide, { html: gateHTML(slide.html) }) : slide));
                }
                // plain string (or other scalar) → one slide — the legacy rendered it as plain html
                return utils.isDefinedAndNotNull(pItemData) ? [{ html: gateHTML(pItemData) }] : [];
            };
            // ---------------------------------------------------------------------------
            // function to render html — thin adapter: delegates to the <rw-bida-item-html>
            // web component. The element itself owns rendering (single slide vs autoplay
            // slideshow), reactivity and lifecycle (see js/items/html.js); this function
            // only bridges the itemData shape to a reactive attribute and runs every
            // HTML-bearing field through the escape/sanitize gate + Unleash-RTE resolution.
            // ---------------------------------------------------------------------------
            const drawHTML = (pItemSel, pItemHeight, pItemData, pItemID, pDefaultConfig, pOversize, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawHTML",
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pItemData: pItemData,
                    pDefaultConfig: pDefaultConfig,
                    pOversize: pOversize,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-html", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // canonical slide array — the gate + host call stay here in the engine
                    const slides = normalizeHtmlSlides(pItemData, pDefaultConfig, pIsSafeItem, pItemID);
                    // setData(null) clears the channel so the element shows its
                    // no-data state (the legacy drew fresh on every draw call)
                    element.setData(slides.length > 0 ? slides : null);
                    // reactive attributes — set only when defined; the element applies
                    // its own defaults when an attribute is absent
                    setAttrIfDefined(element, "no-data-message", pDefaultConfig.noDataMessage);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                    setAttrIfDefined(element, "oversize", pOversize);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawHTML",
                        msg: "Error while trying to render html",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // helper: sanitize a table payload ({header: [...], data: [[...]]}) — every
            // HTML-bearing field (header/cell text) runs through the escape/sanitize
            // gate here in the engine, so the <rw-bida-item-table> element renders the
            // given text as-is; style fields (background, textAlign, color, border)
            // pass through unchanged
            // ---------------------------------------------------------------------------
            const sanitizeTablePayload = (pItemData, pDefaultConfig, pIsSafeItem) => {
                if (!pItemData || typeof pItemData !== "object") {
                    return pItemData;
                }
                const gateText = (pValue) => escapeOrSanitizeHTML(pValue, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                const safePayload = Object.assign({}, pItemData);
                if (Array.isArray(pItemData.header)) {
                    safePayload.header = pItemData.header.map((headerData) => (headerData && typeof headerData === "object" ? Object.assign({}, headerData, { text: gateText(headerData.text) }) : headerData));
                }
                if (Array.isArray(pItemData.data)) {
                    safePayload.data = pItemData.data.map((rowData) => (Array.isArray(rowData) ? rowData.map((cellData) => (cellData && typeof cellData === "object" ? Object.assign({}, cellData, { text: gateText(cellData.text) }) : cellData)) : rowData));
                }
                return safePayload;
            };
            // ---------------------------------------------------------------------------
            // function to render table — thin adapter: delegates to the <rw-bida-item-table>
            // web component. The element itself owns rendering, reactivity and lifecycle
            // (see js/items/table.js); this function only bridges the itemData shape to
            // reactive attributes and runs every HTML-bearing field through the
            // escape/sanitize gate.
            // ---------------------------------------------------------------------------
            const drawTable = (pItemSel, pItemHeight, pItemData, pDefaultConfig, pOversize, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawTable",
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pItemData: pItemData,
                    pDefaultConfig: pDefaultConfig,
                    pOversize: pOversize,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-table", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // payload with gated header/cell text — the gate stays here in the engine
                    const safePayload = sanitizeTablePayload(pItemData, pDefaultConfig, pIsSafeItem);
                    // setData(null) clears the channel so the element renders its empty state
                    element.setData(utils.isDefinedAndNotNull(safePayload) ? safePayload : null);
                    // region table style config — the element's internal DEFAULTS are
                    // the canonical defaults and fill every missing leaf
                    element.setConfig(pDefaultConfig.table || null);
                    // reactive attributes — set only when defined; the element applies
                    // its own defaults when an attribute is absent
                    setAttrIfDefined(element, "item-height", pItemHeight);
                    setAttrIfDefined(element, "oversize", pOversize);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawTable",
                        msg: "Error while trying to render table",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // helper: set an attribute on an element only when the value carries content,
            // running it through the escape/sanitize gate first — the gate lives here in the
            // engine (escapeOrSanitizeHTML) so the web components stay host-agnostic;
            // undefined must not reach the gate (escape mode would render "undefined")
            // ---------------------------------------------------------------------------
            const setSanitizedAttrIfDefined = (pElement, pName, pValue, pDefaultConfig, pIsSafeItem) => {
                if (utils.isDefinedAndNotNull(pValue)) {
                    setAttrIfDefined(pElement, pName, escapeOrSanitizeHTML(pValue, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape));
                }
            };
            // ---------------------------------------------------------------------------
            // function to render list — thin adapter: delegates to the <rw-bida-item-list>
            // web component. The element itself owns rendering, reactivity and lifecycle
            // (see js/items/list.js); this function only bridges the itemData shape to
            // reactive attributes and runs every HTML-bearing row field through the
            // escape/sanitize gate.
            // ---------------------------------------------------------------------------
            const drawList = (pItemSel, pItemHeight, pItemData, pDefaultConfig, pOversize, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawList",
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pItemData: pItemData,
                    pDefaultConfig: pDefaultConfig,
                    pOversize: pOversize,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-list", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // sanitize the HTML-bearing row fields — the gate stays here in the
                    // engine; the grouping itself is a rendering concern and stays in the
                    // element (it groups by the sanitized group value)
                    const safeItems = Array.isArray(pItemData) ? pItemData.map((listItem) => {
                        const safeItem = Object.assign({}, listItem);
                        ["title", "text", "iconText", "group"].forEach((pKey) => {
                            if (utils.isDefinedAndNotNull(safeItem[pKey])) {
                                safeItem[pKey] = escapeOrSanitizeHTML(safeItem[pKey], pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                            }
                        });
                        return safeItem;
                    }) : [];
                    // payload channel — the element applies its own defaults when
                    // nothing is set; scalars stay reactive attributes
                    element.setData(safeItems);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                    setAttrIfDefined(element, "oversize", pOversize);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawList",
                        msg: "Error while trying to render list",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // function to render kpi badges — thin adapter: delegates to the
            // <rw-bida-item-badge> web component. The element itself owns rendering,
            // reactivity and lifecycle (see js/items/badge.js); this function only
            // bridges the itemData shape to reactive attributes and runs every
            // HTML-bearing field through the escape/sanitize gate.
            // ---------------------------------------------------------------------------
            const drawBadges = (pIndex, pItemHeight, pItemSel, pItemData, pDefaultConfig, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawBadges",
                    pIndex: pIndex,
                    pItemHeight: pItemHeight,
                    pItemSel: pItemSel,
                    pItemData: pItemData,
                    pDefaultConfig: pDefaultConfig,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-badge", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // reactive attributes — set only when defined; the element applies
                    // its own defaults when an attribute is absent
                    setAttrIfDefined(element, "index", pIndex);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                    setAttrIfDefined(element, "title-color", pItemData && pItemData.titleColor);
                    setAttrIfDefined(element, "value-color", pItemData && pItemData.valueColor);
                    setAttrIfDefined(element, "icon", pItemData && pItemData.icon);
                    setAttrIfDefined(element, "icon-color", pItemData && pItemData.iconColor);
                    setAttrIfDefined(element, "link", pItemData && pItemData.link);
                    setAttrIfDefined(element, "link-target", pItemData && pItemData.linkTarget);
                    // HTML-bearing fields run through the escape/sanitize gate first
                    setSanitizedAttrIfDefined(element, "title", pItemData && pItemData.title, pDefaultConfig, pIsSafeItem);
                    setSanitizedAttrIfDefined(element, "value", pItemData && pItemData.value, pDefaultConfig, pIsSafeItem);
                    setSanitizedAttrIfDefined(element, "icon-text", pItemData && pItemData.iconText, pDefaultConfig, pIsSafeItem);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawBadges",
                        msg: "Error while trying to render badge",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // function to render kpi card — thin adapter: delegates to the
            // <rw-bida-item-card> web component. The element itself owns rendering,
            // reactivity and lifecycle (see js/items/card.js); this function only
            // bridges the itemData shape to reactive attributes and runs every
            // HTML-bearing field through the escape/sanitize gate.
            // ---------------------------------------------------------------------------
            const drawCard = (pIndex, pItemHeight, pItemSel, pItemData, pDefaultConfig, pOversize, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawCard",
                    pIndex: pIndex,
                    pItemHeight: pItemHeight,
                    pItemSel: pItemSel,
                    pItemData: pItemData,
                    pDefaultConfig: pDefaultConfig,
                    pOversize: pOversize,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-card", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // reactive attributes — set only when defined; the element applies
                    // its own defaults when an attribute is absent
                    setAttrIfDefined(element, "index", pIndex);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                    setAttrIfDefined(element, "oversize", pOversize);
                    setAttrIfDefined(element, "icon", pItemData && pItemData.icon);
                    setAttrIfDefined(element, "icon-back-color", pItemData && pItemData.iconBackColor);
                    setAttrIfDefined(element, "icon-color", pItemData && pItemData.iconColor);
                    setAttrIfDefined(element, "link", pItemData && pItemData.link);
                    setAttrIfDefined(element, "link-target", pItemData && pItemData.linkTarget);
                    // HTML-bearing fields run through the escape/sanitize gate first
                    setSanitizedAttrIfDefined(element, "icon-text", pItemData && pItemData.iconText, pDefaultConfig, pIsSafeItem);
                    setSanitizedAttrIfDefined(element, "value", pItemData && pItemData.value, pDefaultConfig, pIsSafeItem);
                    setSanitizedAttrIfDefined(element, "value-small", pItemData && pItemData.valueSmall, pDefaultConfig, pIsSafeItem);
                    setSanitizedAttrIfDefined(element, "footer", pItemData && pItemData.footer, pDefaultConfig, pIsSafeItem);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawCard",
                        msg: "Error while trying to render card",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // function to render chart — thin adapter: delegates to the <rw-bida-item-chart>
            // web component. The element itself owns rendering, reactivity and lifecycle
            // (see js/items/chart.js); this function only resolves the config precedence
            // (per-item itemConfig → region chart config → hardcoded defaults, via
            // setObjectParameter), runs every HTML-bearing tooltip field through the
            // escape/sanitize gate and hands the resolved options to the element via
            // setConfig().
            // ---------------------------------------------------------------------------
            const drawChart = (pItemSel, pItemHeight, pConfigData, pValuesData, pDefaultConfig, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawChart",
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pConfigData: pConfigData,
                    pValuesData: pValuesData,
                    pDefaultConfig: pDefaultConfig,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    // region config may be partial — the element's internal DEFAULTS
                    // (js/items/chart.js) are the only standard defaults now; normalize
                    // the nested groups so the resolution below never throws
                    const regionChart = pDefaultConfig.d3JSchart || {},
                        regionGauge = regionChart.gauge || {},
                        regionGrid = regionChart.grid || {},
                        regionX = regionChart.x || {},
                        regionXTick = regionX.tick || {},
                        regionY = regionChart.y || {},
                        regionYTick = regionY.tick || {},
                        regionY2 = regionChart.y2 || {},
                        regionY2Tick = regionY2.tick || {},
                        regionZoom = regionChart.zoom || {},
                        regionLegend = regionChart.legend || {},
                        regionLine = regionChart.line || {},
                        regionTooltip = regionChart.tooltip || {};
                    // resolve the chart options with the same precedence as the legacy
                    // inline renderer did — the element receives the fully resolved
                    // options and only owns the rendering
                    const chartTitle = setObjectParameter(pConfigData.chartTitle, regionChart.chartTitle || "").toString(),
                        background = setObjectParameter(pConfigData.background, regionChart.background),
                        lineStep = setObjectParameter(pConfigData.lineStep, regionLine.step);
                    // gauge
                    const gaugeMin = setObjectParameter(pConfigData.gaugeMin, regionGauge.min),
                        gaugeMax = setObjectParameter(pConfigData.gaugeMax, regionGauge.max),
                        gaugeType = setObjectParameter(pConfigData.gaugeType, regionGauge.type),
                        gaugeWidth = setObjectParameter(pConfigData.gaugeWidth, regionGauge.width),
                        gaugeArcMinWidth = setObjectParameter(pConfigData.gaugeArcMinWidth, regionGauge.arcMinWidth),
                        gaugeFullCircle = setObjectParameter(pConfigData.gaugeFullCircle, regionGauge.fullCircle, true),
                        gaugeAxisLabels = setObjectParameter(pConfigData.gaugeAxisLabels, regionGauge.axisLabels, true),
                        gaugeTitle = setObjectParameter(pConfigData.gaugeTitle, regionGauge.title || "").toString();
                    // grid
                    const gridX = setObjectParameter(pConfigData.gridX, regionGrid.x, true),
                        gridY = setObjectParameter(pConfigData.gridY, regionGrid.y, true);
                    // x axis height
                    const heightXAxis = setObjectParameter(pConfigData.xAxisHeight, regionX.axisHeight);
                    // legend
                    const legendShow = setObjectParameter(pConfigData.legendShow, regionLegend.show, true),
                        legendPosition = setObjectParameter(pConfigData.legendPosition, regionLegend.position);
                    // padding — region defaults, then per-item overrides
                    const chartPadding = utils.jsonSaveExtend(null, regionChart.padding);
                    if (utils.isDefinedAndNotNull(pConfigData.paddingBottom)) {
                        chartPadding.bottom = pConfigData.paddingBottom;
                    }
                    if (utils.isDefinedAndNotNull(pConfigData.paddingLeft)) {
                        chartPadding.left = pConfigData.paddingLeft;
                    }
                    if (utils.isDefinedAndNotNull(pConfigData.paddingRight)) {
                        chartPadding.right = pConfigData.paddingRight;
                    }
                    if (utils.isDefinedAndNotNull(pConfigData.paddingTop)) {
                        chartPadding.top = pConfigData.paddingTop;
                    }
                    // padding standard margin — the breathing room added to the
                    // computed auto left/right; region default, then per-item override
                    const autoPaddingMargin = setObjectParameter(pConfigData.autoPaddingMargin, regionChart.autoPaddingMargin);
                    // axis
                    const rotateAxis = setObjectParameter(pConfigData.rotateAxis, regionChart.rotateAxis, true),
                        axisLabelPosition = setObjectParameter(pConfigData.axisLabelPosition, regionChart.axisLabelPosition);
                    // tooltip
                    const tooltipShow = setObjectParameter(pConfigData.tooltipShow, regionTooltip.show, true),
                        tooltipGrouped = setObjectParameter(pConfigData.tooltipGrouped, regionTooltip.grouped, true);
                    // transition duration — legacy `||` quirk: a falsy item value
                    // (e.g. 0) falls back to the region config
                    const transitionDuration = setObjectParameter(pConfigData.transitionDuration || regionChart.transitionDuration);
                    // render mode
                    const renderCanvas = setObjectParameter(pConfigData.renderCanvas, regionChart.renderCanvas, true);
                    // x axis
                    const xShow = setObjectParameter(pConfigData.xShow, regionX.show, true),
                        xLabel = setObjectParameter(pConfigData.xLabel, regionX.label || "").toString();
                    const xType = setObjectParameter(pConfigData.xType, regionX.type);
                    // x ticks
                    const xTickCutAfter = setObjectParameter(pConfigData.xTickCutAfter, regionXTick.cutAfter),
                        xTickMaxNumber = setObjectParameter(pConfigData.xTickMaxNumber, regionXTick.maxNumber),
                        xTickRotation = setObjectParameter(pConfigData.xTickRotation, regionXTick.rotation),
                        xTickMultiline = setObjectParameter(pConfigData.xTickMultiline, regionXTick.multiline, true),
                        xTickFit = setObjectParameter(pConfigData.xTickFit, regionXTick.fit, true),
                        xTickAutoRotate = setObjectParameter(pConfigData.xTickAutoRotate, regionXTick.autoRotate, true);
                    // timeseries formats — only resolved for the timeseries type
                    // (legacy kept them null otherwise; the element rebuilds the
                    // category tick format function from x.tick.cutAfter)
                    let xTimeFormat = null,
                        xTickTimeFormat = null;
                    if (xType === "timeseries") {
                        xTimeFormat = setObjectParameter(pConfigData.xTimeFormat, regionX.timeFormat);
                        xTickTimeFormat = setObjectParameter(pConfigData.xTickTimeFormat, regionXTick.timeFormat);
                    }
                    // y axis — legacy `||` quirks on min/max/culling/unit
                    const yLabel = setObjectParameter(pConfigData.yLabel, regionY.label || "").toString(),
                        yLog = setObjectParameter(pConfigData.yLog, regionY.log, true),
                        yMin = pConfigData.yMin || regionY.min,
                        yMax = pConfigData.yMax || regionY.max,
                        yCulling = pConfigData.yTickMaxNumber || regionYTick.maxNumber,
                        yUnit = pConfigData.yUnit || regionY.unit;
                    // y2 axis
                    const y2Label = setObjectParameter(pConfigData.y2Label, regionY2.label || "").toString(),
                        y2Log = setObjectParameter(pConfigData.y2Log, regionY2.log, true),
                        y2Min = setObjectParameter(pConfigData.y2Min, regionY2.min),
                        y2Max = setObjectParameter(pConfigData.y2Max, regionY2.max),
                        y2Culling = setObjectParameter(pConfigData.y2TickMaxNumber, regionY2Tick.maxNumber),
                        y2Unit = setObjectParameter(pConfigData.y2Unit, regionY2.unit);
                    // zoom — the element derives the subchart/zoomEnabled combination
                    const zoomType = setObjectParameter(pConfigData.zoomType, regionZoom.type),
                        zoomEnabled = setObjectParameter(pConfigData.zoomEnabled, regionZoom.enabled, true),
                        zoomRescale = setObjectParameter(pConfigData.zoomRescale, regionZoom.rescale, true);
                    // regions — complex JSON: per-item itemConfig wins over the
                    // region chartConf (d3JSchart.regions); both may be absent,
                    // the element DEFAULTS (null) closes the precedence chain
                    const chartRegions = utils.isDefinedAndNotNull(pConfigData.regions)
                        ? pConfigData.regions
                        : regionChart.regions;
                    // targets — same precedence as regions: a number draws one
                    // horizontal line, an array one tick per x category; the
                    // data-borne row targets (row.target/row.targetColor) ride
                    // the rows themselves and win per category inside the
                    // element — the config channel only fills the gaps
                    const chartTarget = utils.isDefinedAndNotNull(pConfigData.target)
                        ? pConfigData.target
                        : regionChart.target,
                        chartTargetColor = utils.isDefinedAndNotNull(pConfigData.targetColor)
                            ? pConfigData.targetColor
                            : regionChart.targetColor,
                        chartTargetLabel = utils.isDefinedAndNotNull(pConfigData.targetLabel)
                            ? pConfigData.targetLabel
                            : regionChart.targetLabel;
                    // host message for the drag-zoom reset button — bare apex call
                    // via getApexMessage (logs an error when APEXIR_RESET is not
                    // registered in the app messages); the element hands it to
                    // billboard via zoom.resetButton.text (billboard renders it
                    // escaped as text and falls back to its default when empty)
                    const zoomResetText = utils.getApexMessage("APEXIR_RESET");
                    // data points / absolute values
                    const chartThreshold = setObjectParameter(pConfigData.threshold, regionChart.threshold),
                        showDataPoints = setObjectParameter(pConfigData.showDataPoints, regionChart.showDataPoints, true),
                        showAbsoluteValues = setObjectParameter(pConfigData.showAbsoluteValues, regionChart.showAbsoluteValues);
                    // the resolved options — one JSON object mirroring the element's
                    // internal DEFAULTS shape; the element deep-merges it and owns
                    // the billboard rendering from here on
                    const chartConfig = {
                        axisLabelPosition: axisLabelPosition,
                        background: background,
                        renderCanvas: renderCanvas,
                        chartTitle: chartTitle,
                        gauge: {
                            min: gaugeMin,
                            max: gaugeMax,
                            type: gaugeType,
                            width: gaugeWidth,
                            arcMinWidth: gaugeArcMinWidth,
                            fullCircle: gaugeFullCircle,
                            title: gaugeTitle,
                            axisLabels: gaugeAxisLabels
                        },
                        grid: {
                            x: gridX,
                            y: gridY
                        },
                        legend: {
                            position: legendPosition,
                            show: legendShow
                        },
                        line: {
                            step: lineStep
                        },
                        padding: chartPadding,
                        regions: chartRegions,
                        target: chartTarget,
                        targetColor: chartTargetColor,
                        targetLabel: chartTargetLabel,
                        autoPaddingMargin: autoPaddingMargin,
                        rotateAxis: rotateAxis,
                        showDataPoints: showDataPoints,
                        showAbsoluteValues: showAbsoluteValues,
                        threshold: chartThreshold,
                        tooltip: {
                            grouped: tooltipGrouped,
                            show: tooltipShow
                        },
                        transitionDuration: transitionDuration,
                        x: {
                            axisHeight: heightXAxis,
                            label: xLabel,
                            timeFormat: xTimeFormat,
                            type: xType,
                            show: xShow,
                            tick: {
                                cutAfter: xTickCutAfter,
                                maxNumber: xTickMaxNumber,
                                multiline: xTickMultiline,
                                rotation: xTickRotation,
                                autoRotate: xTickAutoRotate,
                                timeFormat: xTickTimeFormat,
                                fit: xTickFit
                            }
                        },
                        y: {
                            label: yLabel,
                            log: yLog,
                            max: yMax,
                            min: yMin,
                            unit: yUnit,
                            tick: {
                                maxNumber: yCulling
                            }
                        },
                        y2: {
                            label: y2Label,
                            log: y2Log,
                            max: y2Max,
                            min: y2Min,
                            unit: y2Unit,
                            tick: {
                                maxNumber: y2Culling
                            }
                        },
                        zoom: {
                            enabled: zoomEnabled,
                            type: zoomType,
                            rescale: zoomRescale,
                            resetText: zoomResetText
                        }
                    };
                    const safeRows = gateTooltipRows(pValuesData, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-chart", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // payload channels — the element applies its own defaults when
                    // nothing is set; scalars stay reactive attributes
                    element.setConfig(chartConfig);
                    element.setData(safeRows);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawChart",
                        msg: "Error while trying to render chart",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // function to render d3JS analog clock
            // ---------------------------------------------------------------------------
            const drawClock = (pItemSel, pItemHeight, pItemData, pItemConfig, pDefaultConfig) => {
                utils.logInfo({
                    fct: "drawClock",
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pItemData: pItemData,
                    pItemConfig: pItemConfig,
                    pDefaultConfig: pDefaultConfig
                });
                try {
                    // region config may be partial — the element's internal DEFAULTS
                    // (js/items/clock.js) are the only standard defaults now; normalize
                    // the nested groups so the resolution below never throws
                    const regionClock = pDefaultConfig.clockOptions || {},
                        regionHands = regionClock.hands || {},
                        regionCircle = regionClock.circle || {},
                        regionHour = regionClock.hour || {},
                        regionSecond = regionClock.second || {},
                        regionLabel = regionClock.label || {};
                    // thin adapter: delegate to the <rw-bida-item-clock> web component.
                    // The element itself owns rendering, reactivity, defaults and lifecycle
                    // (see js/items/clock.js); this function only bridges the
                    // itemConfig/pDefaultConfig/itemData shapes to reactive attributes.
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-clock", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // reactive attributes — set only when defined; the element applies
                    // its internal defaults when an attribute is absent
                    setAttrIfDefined(element, "item-height", pItemHeight);
                    setAttrIfDefined(element, "start-date", pItemData && pItemData.startDate);
                    setAttrIfDefined(element, "label", pItemData && pItemData.label);
                    setAttrIfDefined(element, "label-2", pItemData && pItemData.label2);
                    setAttrIfDefined(element, "date-format", setObjectParameter(pItemConfig.dateFormat, regionClock.dateFormat));
                    setAttrIfDefined(element, "shadows", setObjectParameter(pItemConfig.shadows, regionClock.shadows, true));
                    setAttrIfDefined(element, "second-label", setObjectParameter(pItemConfig.secondLabel, regionSecond.label, true));
                    setAttrIfDefined(element, "circle-width", setObjectParameter(pItemConfig.circleWidth, regionCircle.width));
                    setAttrIfDefined(element, "circle-color", setObjectParameter(pItemConfig.circleColor, regionCircle.color));
                    setAttrIfDefined(element, "circle-fill-color", setObjectParameter(pItemConfig.circleFillColor, regionCircle.fillColor));
                    setAttrIfDefined(element, "hands-cover-size", setObjectParameter(pItemConfig.handsCoverSize, regionHands.coverSize));
                    setAttrIfDefined(element, "hand-cover-fill-color", setObjectParameter(pItemConfig.handCoverFillColor, regionHands.coverFillColor));
                    setAttrIfDefined(element, "hand-cover-stroke-color", setObjectParameter(pItemConfig.handCoverStrokeColor, regionHands.coverStrokeColor));
                    setAttrIfDefined(element, "hand-color", setObjectParameter(pItemConfig.handColor, regionHands.color));
                    setAttrIfDefined(element, "hour-hand-color", setObjectParameter(pItemConfig.hourHandColor || pItemConfig.handColor, regionHands.hourColor || regionHands.color));
                    setAttrIfDefined(element, "minute-hand-color", setObjectParameter(pItemConfig.minuteHandColor || pItemConfig.handColor, regionHands.minuteColor || regionHands.color));
                    setAttrIfDefined(element, "second-hand-color", setObjectParameter(pItemConfig.secondHandColor || pItemConfig.handColor, regionHands.secondColor || regionHands.color));
                    setAttrIfDefined(element, "second-tick-color", setObjectParameter(pItemConfig.secondTickColor, regionSecond.tickColor));
                    setAttrIfDefined(element, "hour-tick-color", setObjectParameter(pItemConfig.hourTickColor, regionHour.tickColor));
                    setAttrIfDefined(element, "hour-label-color", setObjectParameter(pItemConfig.hourLabelColor, regionHour.labelColor));
                    setAttrIfDefined(element, "second-label-color", setObjectParameter(pItemConfig.secondLabelColor, regionSecond.labelColor));
                    setAttrIfDefined(element, "label-color", setObjectParameter(pItemConfig.labelColor, regionLabel.labelColor));
                    setAttrIfDefined(element, "label-color-2", setObjectParameter(pItemConfig.labelColor2, regionLabel.labelColor2));
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawClock",
                        msg: "Error while trying to render clock",
                        err: e
                    });
                }
            };

            // ---------------------------------------------------------------------------
            // function to draw a calendar — thin adapter: delegates to the
            // <rw-bida-item-calendar> web component. The element itself owns the
            // FullCalendar instantiation, reactivity and lifecycle (see
            // js/items/calendar.js); this function only resolves the config
            // precedence (per-item itemConfig → region calendar config → hardcoded
            // defaults, via setObjectParameter), resolves the host locale + today
            // label, runs every HTML-bearing event field through the escape/sanitize
            // gate and hands the resolved options to the element as attributes.
            // ---------------------------------------------------------------------------
            const drawCalendar = (pItemSel, pItemHeight, pItemData, pItemConfig, pDefaultConfig, pOversize, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawCalendar",
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pItemData: pItemData,
                    pItemConfig: pItemConfig,
                    pDefaultConfig: pDefaultConfig,
                    pOversize: pOversize,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    // resolve the calendar options with the same precedence as the
                    // legacy inline renderer did — the element receives the fully
                    // resolved options and only owns the rendering
                    const eventLimit = setObjectParameter(pItemConfig.eventLimitPerDay, pDefaultConfig.calendarOptions.eventLimitPerDay),
                        displayTime = setObjectParameter(pItemConfig.displayTime, pDefaultConfig.calendarOptions.displayTime, true),
                        hours12 = setObjectParameter(pItemConfig.hours12, pDefaultConfig.calendarOptions.hours12, true),
                        timeGridStartTime = setObjectParameter(pItemConfig.timeGridStartTime, pDefaultConfig.calendarOptions.timeGridStartTime),
                        viewType = setObjectParameter(pItemConfig.viewType, pDefaultConfig.calendarOptions.viewType);
                    // apex.locale is only available on 21.2 — legacy guarded check,
                    // without a host the element falls back to its own defaults
                    const locale = apex.locale && apex.locale.getLanguage ? apex.locale.getLanguage() : undefined;
                    // host messages for the toolbar buttons — bare apex calls
                    // (same as legacy); getApexMessage logs an error when a
                    // message is not registered (it must be added to the APEX
                    // app messages); without a host the bare call throws and the
                    // catch below shows the item error message
                    const todayLabel = utils.getApexMessage("APEX.DATEPICKER.TODAY"),
                        nextMonthLabel = utils.getApexMessage("APEX.DATEPICKER.NEXT_MONTH"),
                        prevMonthLabel = utils.getApexMessage("APEX.DATEPICKER.PREVIOUS_MONTH");
                    // the element applies the en-bz locale workaround and the
                    // viewType validation itself — the adapter passes the resolved
                    // raw values
                    const calendarConfig = {
                        eventLimitPerDay: eventLimit,
                        displayTime: displayTime,
                        hours12: hours12,
                        timeGridStartTime: timeGridStartTime,
                        viewType: viewType,
                        locale: locale,
                        todayLabel: todayLabel,
                        nextMonthLabel: nextMonthLabel,
                        prevMonthLabel: prevMonthLabel
                    };
                    // gate the HTML-bearing event fields per event — the gate stays
                    // here in the engine; the element renders the given HTML as-is.
                    // FullCalendar moves unknown top-level event properties into
                    // extendedProps, so both shapes are gated robustly.
                    const safeEvents = Array.isArray(pItemData) ? pItemData.map((eventData) => {
                        const safeEvent = Object.assign({}, eventData);
                        if (utils.isDefinedAndNotNull(safeEvent.title)) {
                            safeEvent.title = escapeOrSanitizeHTML(safeEvent.title, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                        }
                        if (utils.isDefinedAndNotNull(safeEvent.details)) {
                            safeEvent.details = escapeOrSanitizeHTML(safeEvent.details, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                        }
                        if (safeEvent.extendedProps && utils.isDefinedAndNotNull(safeEvent.extendedProps.details)) {
                            safeEvent.extendedProps = Object.assign({}, safeEvent.extendedProps);
                            safeEvent.extendedProps.details = escapeOrSanitizeHTML(safeEvent.extendedProps.details, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                        }
                        return safeEvent;
                    }) : [];
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-calendar", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // payload channels — the element applies its own defaults when
                    // nothing is set; scalars stay reactive attributes
                    element.setConfig(calendarConfig);
                    element.setData(safeEvents);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                    setAttrIfDefined(element, "oversize", pOversize);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawCalendar",
                        msg: "Error while trying to render calendar",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // function to render the note (Pell rich text) editor — thin adapter: delegates
            // to the <rw-bida-item-note> web component. The element itself owns the editor
            // (pell init, actions, content injection, height handling — see
            // js/items/note.js); this function only extracts the legacy itemData shape,
            // runs the content through the escape/sanitize gate and hands the save-action
            // host config (ajaxID, items2Submit, errorMessage, region container selector,
            // item identity) to the element via the payload channels.
            // ---------------------------------------------------------------------------
            const drawNoteEditor = (pItemID, pItemSel, pItemHeight, pItemData, pDefaultConfig, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawNoteEditor",
                    pItemID: pItemID,
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pItemData: pItemData,
                    pDefaultConfig: pDefaultConfig,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-note", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // legacy itemData shape: {text: ...} object or plain string — extract
                    // here and run the HTML through the escape/sanitize gate (the gate
                    // stays in the engine; the element renders the given HTML as-is)
                    const str = pItemData && typeof pItemData === "object" ? pItemData.text : pItemData;
                    const safeContent = escapeOrSanitizeHTML(str, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                    // payload channels — the save action's host config is plain JSON-safe
                    // data; scalars stay reactive attributes
                    element.setConfig({
                        itemID: pItemID,
                        itemSel: pItemSel,
                        containerSel: containerIDSel,
                        ajaxID: pAjaxID,
                        items2Submit: pDefaultConfig.items2Submit,
                        errorMessage: pDefaultConfig.errorMessage
                    });
                    element.setData(safeContent);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawNoteEditor",
                        msg: "Error while trying to render note editor",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // function to render d3JS calendar heatmap — thin adapter: delegates to
            // the <rw-bida-item-calendarheatmap> web component. The element itself
            // owns the d3 rendering and reactivity (see
            // js/items/calendarHeatmap.js); this function only resolves the locale
            // options (the legacy guarded apex.locale.getSettings check), runs every
            // HTML-bearing tooltip field through the escape/sanitize gate and hands
            // the resolved values to the element as attributes.
            // ---------------------------------------------------------------------------
            const drawCalendarHeatmap = (pItemSel, pItemHeight, pConfigData, pValuesData, pDefaultConfig, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawCalendarHeatmap",
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pConfigData: pConfigData,
                    pValuesData: pValuesData
                });
                try {
                    // apex.locale only exists on 21.2+ — the adapter only sends
                    // host-resolved values here; when the API is missing the
                    // element's internal DEFAULTS (English fallback — the single
                    // source of truth, js/items/calendarHeatmap.js) fill the gap
                    const heatmapConfig = {};
                    // check if the all needed apex.locale api's are available
                    if (typeof apex.locale.getSettings === "function" && apex.locale.getSettings().calendar && apex.locale.getSettings().calendar.startOfWeek) {
                        heatmapConfig.startOfWeek = apex.locale.getSettings().calendar.startOfWeek;
                        heatmapConfig.localeMonths = apex.locale.getAbbrevMonthNames();
                        heatmapConfig.localeDays = apex.locale.getAbbrevDayNames();
                    }
                    const safeRows = gateTooltipRows(pValuesData, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-calendarheatmap", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // payload channels — the element applies its own defaults when
                    // nothing is set; scalars stay reactive attributes
                    element.setConfig(heatmapConfig);
                    element.setData(safeRows);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawCalendarHeatmap",
                        msg: "Error while trying to render calendar heatmap",
                        err: e
                    });
                }
            };
            // ---------------------------------------------------------------------------
            // function to render d3JS geoMap — thin adapter: delegates to the
            // <rw-bida-item-map> web component. The element itself owns rendering
            // (projection, tour animation, zoom, GeoJSON load + cache) and
            // lifecycle (see js/items/map.js); this function only bridges the
            // itemConfig shape to the payload channels and runs every
            // HTML-bearing field through the escape/sanitize gate.
            // ---------------------------------------------------------------------------
            const drawD3Map = (pItemSel, pItemHeight, pItemData, pItemConfig, pDefaultConfig, pIsSafeItem) => {
                utils.logInfo({
                    fct: "drawD3Map",
                    pItemSel: pItemSel,
                    pItemHeight: pItemHeight,
                    pItemData: pItemData,
                    pItemConfig: pItemConfig,
                    pDefaultConfig: pDefaultConfig,
                    pIsSafeItem: pIsSafeItem
                });
                try {
                    // ---------------------------------------------------------------------------
                    // helper: sanitize a map payload (array of point objects) — every
                    // HTML-bearing field (tooltip) runs through the escape/sanitize gate
                    // here in the engine, so the <rw-bida-item-map> element renders the
                    // given tooltip HTML as-is; geometry/style fields pass through unchanged
                    // ---------------------------------------------------------------------------
                    const sanitizeMapPoints = (pItemData, pDefaultConfig, pIsSafeItem) => {
                        if (!Array.isArray(pItemData)) {
                            return pItemData;
                        }
                        const gateText = (pValue) => escapeOrSanitizeHTML(pValue, pDefaultConfig, pIsSafeItem, pRequireHTMLEscape);
                        return pItemData.map((point) => (point && typeof point === "object" ? Object.assign({}, point, { tooltip: gateText(point.tooltip) }) : point));
                    };

                    const pCon$ = $(pItemSel);
                    // reuse the element if it already exists — otherwise create it
                    const element = getOrCreateElement(pCon$, "rw-bida-item-map", () => {
                        showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    });
                    // region config may be partial — the element's internal DEFAULTS
                    // (js/items/map.js) are the only standard map defaults now;
                    // normalize the nested groups so the resolution below never throws
                    const regionMapOptions = pDefaultConfig.mapOptions || {},
                        regionTour = regionMapOptions.tour || {},
                        regionCircles = regionMapOptions.circles || {},
                        regionMap = regionMapOptions.map || {};
                    // resolve the map options with the same precedence as the legacy
                    // inline renderer did — the element receives the fully resolved
                    // options and only owns the rendering
                    const mapConfig = {
                        tour: {
                            enabled: setObjectParameter(pItemConfig.tourEnabled, regionTour.enabled, true),
                            direction: setObjectParameter(pItemConfig.tourDirection, regionTour.direction),
                            speed: setObjectParameter(pItemConfig.tourSpeed, regionTour.speed),
                            start: setObjectParameter(pItemConfig.tourStart, regionTour.start),
                            shadowEffect: setObjectParameter(pItemConfig.tourShadowEffect, regionTour.shadowEffect, true)
                        },
                        circles: {
                            color: setObjectParameter(pItemConfig.circlesColor, regionCircles.color),
                            radius: setObjectParameter(pItemConfig.circlesRadius, regionCircles.radius),
                            opacity: setObjectParameter(pItemConfig.circlesOpacity, regionCircles.opacity),
                            opacityHover: setObjectParameter(pItemConfig.circlesOpacityHover, regionCircles.opacityHover),
                            shadows: setObjectParameter(pItemConfig.circlesShadows, regionCircles.shadows, true)
                        },
                        map: {
                            stroke: setObjectParameter(pItemConfig.mapStroke, regionMap.stroke),
                            strokeWidth: setObjectParameter(pItemConfig.mapStrokeWidth, regionMap.strokeWidth),
                            color: setObjectParameter(pItemConfig.mapColor, regionMap.color),
                            centerLongitude: setObjectParameter(pItemConfig.mapCenterLongitude, regionMap.centerLongitude),
                            centerLatitude: setObjectParameter(pItemConfig.mapCenterLatitude, regionMap.centerLatitude),
                            initialZoom: setObjectParameter(pItemConfig.mapInitialZoom, regionMap.initialZoom),
                            zoomEnabled: setObjectParameter(pItemConfig.mapZoomEnabled, regionMap.zoomEnabled, true),
                            shadows: setObjectParameter(pItemConfig.mapShadows, regionMap.shadows, true)
                        }
                    };
                    // gated tooltip fields — the gate stays here in the engine
                    const safePoints = sanitizeMapPoints(pItemData, pDefaultConfig, pIsSafeItem);
                    // payload channels — the element applies its own defaults when
                    // nothing is set; scalars stay reactive attributes
                    element.setData(safePoints);
                    element.setConfig(mapConfig);
                    setAttrIfDefined(element, "map-url", pMapURL);
                    setAttrIfDefined(element, "item-height", pItemHeight);
                } catch (e) {
                    showItemErrorMessage(pItemSel, pDefaultConfig.errorMessage);
                    utils.logError({
                        fct: "drawD3Map",
                        msg: "Error while trying to render map",
                        err: e
                    });
                }
            };
        }
    };
};
