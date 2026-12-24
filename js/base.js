// js/base.js — the dashboard foundation: window.RoWe namespace + BidaItemElement.
//
// This file is the single foundation: it creates window.RoWe (the ONLY window
// global — the page-lifecycle flag isPageUnloading + its beforeunload/pageshow
// listeners live under RoWe.bida), registers window.RoWe.bida.utils, and defines BidaItemElement (exposed as
// window.RoWe.bida.base) — the base class for dashboard item custom elements.
// Load order: js/script.js -> this file -> item files; items extend
// window.RoWe.bida.base and call the inherited helpers (this._...) or super.
//
// Subclass contract:
// - declare `static get observedAttributes()` — return
//   [...super.observedAttributes, ...own]: the base contributes the item frame
//   attributes (item-title, item-subtext-*, item-options-link* — see
//   ITEM_FRAME_ATTRIBUTES), the subclass adds its own reactive SCALAR attributes
//   (strings/numbers/booleans like item-height); complex JSON payloads (item
//   data, option trees) are NOT attributes — they arrive via the inherited
//   setData()/setConfig() methods and are read in _renderBody() as this._data /
//   this._config (see .agents/rules/complex-attributes.md)
// - implement `_renderBody()` — render the item CONTENT into
//   this._contentContainer (wipe the CONTAINER's children, never the element's
//   children — the base owns the container and the frame nodes around it); the
//   base _render() template calls _renderItemFrame() first, then _renderBody()
//   (or the error/no-data state message)
// - optionally override `_pause()`, `_resume()`, `_teardown()`, `_onResize()`
// - optionally override connectedCallback/disconnectedCallback — call super first
//   (or last) so the central lifecycle keeps working

(function (root) {
    "use strict";
    // foundation namespace: window.RoWe — the ONLY window global of the foundation
    root.RoWe = root.RoWe || {};
    // dashboard sub-namespace: RoWe.bida (merge-safe) — created here for the
    // page-lifecycle flag below; featureDetails/bida.base follow later in the file
    root.RoWe.bida = root.RoWe.bida || {};
    // page-lifecycle tracking: RoWe.bida.isPageUnloading — set while the
    // browser navigates away, so AJAX error callbacks can distinguish "request
    // aborted because the page is unloading" from a genuine server/network
    // failure and suppress the user-facing error in the first case (see
    // isNavigationAbort below). Merge-safe: the flag + listeners exist exactly
    // once, however often the foundation loads.
    if (root.RoWe.bida.isPageUnloading === undefined) {
        root.RoWe.bida.isPageUnloading = false;
        root.addEventListener("beforeunload", () => {
            root.RoWe.bida.isPageUnloading = true;
        });
        // bfcache: beforeunload fires when the page enters the back/forward
        // cache, but a restore re-activates the page WITHOUT re-running the
        // scripts — reset the flag so genuine errors surface again on the
        // restored page
        root.addEventListener("pageshow", (pEvent) => {
            if (pEvent.persisted) {
                root.RoWe.bida.isPageUnloading = false;
            }
        });
    }
    // shared utils: curated copy of the dashboard's selection from the sibling repo
    // util.js-for-APEX-Plug-ins (sync rules in the header + AGENTS.md); registered
    // before the HTMLElement guard so the utils survive browsers without custom
    // element support
    root.RoWe.bida.utils = root.RoWe.bida.utils || {
        // true for every value that is not undefined, null or ""
        isDefinedAndNotNull: (pInput) => {
            return typeof pInput !== "undefined" && pInput !== null && pInput !== "";
        },
        // text longer than textLength is cut to textLength chars with a "..." suffix
        cutString: (pText, pTextLength) => {
            try {
                if (pTextLength < 0) {
                    return pText;
                } else {
                    return pText.length > pTextLength ? pText.substring(0, pTextLength - 3) + "..." : pText;
                }
            } catch {
                return pText;
            }
        },
        // plain trailing-edge debounce, default 50 ms
        debounce: (pFunction, pTimeout = 50) => {
            let timer;
            return (...args) => {
                clearTimeout(timer);
                timer = setTimeout(function () {
                    pFunction.apply(this, args);
                }, pTimeout);
            };
        },
        // central access to the APEX UT chart palette:
        // --u-color-1 .. --u-color-10 are Theme Roller adjustable CSS
        // variables (Iris defaults in dev-harness/css/bridge.css when running
        // outside APEX, defined by the UT when running inside APEX).
        // The 0-based index wraps via modulo, so any index >= 10 re-uses
        // the palette (e.g. 20 -> --u-color-1). On any error or empty
        // palette the first color (or null) is returned.
        themeColor: (pIndex) => {
            let pattern = null;
            try {
                const computed = getComputedStyle(document.documentElement);
                pattern = [];
                for (let i = 1; i <= 10; i++) {
                    const c = computed.getPropertyValue(`--u-color-${i}`).trim();
                    if (c) {
                        pattern.push(c);
                    }
                }
                if (!pattern.length) {
                    return null;
                }
                // modulo so any index wraps around the palette (20 -> color 1)
                return pattern[pIndex % pattern.length];
            } catch {
                return (pattern && pattern[0]) || null;
            }
        },
        groupObjectArray: (pObjectArr, pKeyField) => {
            if (pObjectArr && Array.isArray(pObjectArr)) {
                return pObjectArr.reduce((pRetVal, pValue) => {
                    let key = pValue[pKeyField];
                    if (key) {
                        // workaround for object sort of numbers
                        key = "\u200b" + key;
                        (pRetVal[key] = pRetVal[key] || []).push(pValue);
                    }
                    return pRetVal;
                }, {});
            } else {
                return [];
            }
        },
        link: (pLink, pTarget = "_parent") => {
            // safe-href gate: vbscript:/data: never navigate (javascript: stays
            // allowed — maintainer decision); a blocked scheme is a misconfig and
            // fires an error, an absent link stays silent
            const safeLink = utils.safeLinkUrl(pLink);
            if (!safeLink) {
                if (typeof pLink === "string" && pLink !== "") {
                    utils.logError({
                        fct: "link",
                        msg: "Blocked unsafe link target (vbscript:/data: scheme)",
                        link: pLink,
                        target: pTarget
                    });
                }
                return;
            }
            if (["_parent", "_self"].includes(pTarget)) {
                apex.navigation.redirect(safeLink);
            } else {
                // noopener: the opened page must not receive window.opener back
                window.open(safeLink, pTarget, "noopener");
            }
        },
        // link-target gate (SEC-1) — mirror of the sister repo util.js (identical
        // body). javascript: stays allowed (trusted developer config); the dead/
        // legacy schemes vbscript:/data: are blocked. getIcon$ uses its own check.
        safeLinkUrl: (pLink) => {
            if (typeof pLink !== "string") {
                return pLink;
            }
            // normalize the way the browser URL parser does — strip leading/trailing
            // C0 controls + space, remove embedded tab/LF/CR — so the scheme check
            // cannot be bypassed with whitespace-obfuscated values ("  vbscript:...",
            // "data\t:...")
            /* eslint-disable no-control-regex */
            const normalized = String(pLink)
                .replace(/^[\u0000-\u0020\u007F]+|[\u0000-\u0020\u007F]+$/g, "")
                .replace(/[\u0009\u000A\u000D]/g, "");
            /* eslint-enable no-control-regex */
            const schemeMatch = normalized.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
            const scheme = schemeMatch ? schemeMatch[1].toLowerCase() : null;
            return (scheme === "vbscript" || scheme === "data") ? "" : pLink;
        },
        linkAnchor$: (pLink, pLinkTarget) => {
            const safeHref = utils.safeLinkUrl(pLink);
            if (!safeHref) {
                return null;
            }
            const a$ = $("<a></a>")
                .addClass("bida-a")
                .attr("href", safeHref);
            if (utils.isDefinedAndNotNull(pLinkTarget)) {
                a$.attr("target", pLinkTarget);
                a$.attr("rel", "noopener noreferrer");
            }
            return a$;
        },
        tooltip: {
            // element currently associated with the tooltip via aria-describedby
            lastTrigger: null,
            // self-contained tooltip style (dark, billboard.js modern look).
            // Injected once via <style id="bida-rw-tooltip-style"> so the util
            // also works in projects without any bida css file. When
            // dev-harness/css/bridge.css is loaded it defines the same rules
            // afterwards and its variables can override these defaults
            // (e.g. from the APEX theme).
            injectStyle: () => {
                if ($("#bida-rw-tooltip-style").length > 0) {
                    return;
                }
                $("<style>")
                    .attr("id", "bida-rw-tooltip-style")
                    .text(
                        ".rw-tooltip{background-color:var(--ut-body-nav-background-color,#404244);color:var(--ut-body-nav-text-color,#fff);border-radius:var(--ut-component-border-radius,2px);box-shadow:var(--ut-component-box-shadow,0 2px 6px rgba(0,0,0,.3));font-family:var(--a-base-font-family,inherit);font-size:var(--ut-text-body-xs-font-size,.75rem);line-height:var(--ut-text-body-xs-line-height,1.4);max-width:var(--rw-tooltip-max-width,400px);padding:var(--rw-tooltip-padding,8px);z-index:var(--rw-tooltip-z-index,2000);display:block;overflow-wrap:break-word;word-wrap:break-word;hyphens:auto}.rw-tooltip *{max-width:100%;overflow-wrap:break-word;word-wrap:break-word;hyphens:auto;white-space:normal}.rw-tooltip img{object-fit:contain;object-position:50% 0%}"
                    )
                    .appendTo("head");
            },
            show: (pHtmlContent, pBackgroundColor, pMaxWidth) => {
                try {
                    if ($("#dynToolTip").length === 0) {
                        utils.tooltip.injectStyle();
                        const tooltip$ = $("<div></div>")
                            .attr("id", "dynToolTip")
                            // explicit role so screen readers announce it as a tooltip
                            .attr("role", "tooltip")
                            .addClass("rw-tooltip")
                            .css("position", "absolute")
                            .css("top", "0")
                            .css("left", "0")
                            .css("visibility", "hidden");
                        if (pBackgroundColor) {
                            tooltip$.css("background-color", pBackgroundColor);
                        }
                        if (pMaxWidth) {
                            tooltip$.css("max-width", pMaxWidth);
                        }
                        $("body").append(tooltip$);
                    }
                    $("#dynToolTip").css("visibility", "visible");
                    $("#dynToolTip").html(pHtmlContent);
                } catch (e) {
                    apex.debug.error({
                        module: "utils.js",
                        msg: "Error while trying to show tooltip",
                        err: e
                    });
                }
            },
            setPosition: (pEvent) => {
                // Vanilla replacement for jQuery UI's position({ my: "left+6 top+6",
                // of: pEvent, collision: "flipfit" }) — jQuery UI is no longer a
                // dependency (26.12.15). jQuery UI anchors an event `of` at the
                // cursor (pageX/pageY, treated as a 0x0 box), so the tooltip's
                // top-left sits 6px right/below the cursor; flip mirrors it to the
                // other side of the cursor when it would overflow the viewport and
                // fit clamps it into view — reproduced 1:1 below.
                const $tip$ = $("#dynToolTip");
                let anchorX = null;
                let anchorY = null;
                if (pEvent) {
                    if (typeof pEvent.pageX === "number" && typeof pEvent.pageY === "number") {
                        anchorX = pEvent.pageX;
                        anchorY = pEvent.pageY;
                    } else if (pEvent.target && pEvent.target.nodeType === 1) {
                        const rect = pEvent.target.getBoundingClientRect();
                        anchorX = rect.left + window.scrollX;
                        anchorY = rect.top + window.scrollY;
                    }
                }
                if (anchorX !== null) {
                    const vpW = document.documentElement.clientWidth;
                    const vpH = document.documentElement.clientHeight;
                    const scrollX = window.scrollX;
                    const scrollY = window.scrollY;
                    const tipW = $tip$.outerWidth();
                    const tipH = $tip$.outerHeight();
                    let left = anchorX + 6;
                    let top = anchorY + 6;
                    // flip: overflow right/bottom → mirror across the anchor
                    if (left + tipW > scrollX + vpW) {
                        left = anchorX - tipW - 6;
                    }
                    if (top + tipH > scrollY + vpH) {
                        top = anchorY - tipH - 6;
                    }
                    // fit: clamp into the viewport
                    left = Math.max(scrollX, Math.min(left, scrollX + Math.max(0, vpW - tipW)));
                    top = Math.max(scrollY, Math.min(top, scrollY + Math.max(0, vpH - tipH)));
                    $tip$.offset({ left: left, top: top });
                }
                // link the tooltip to the hovered element so screen readers can find
                // its content via aria-describedby
                if (pEvent && pEvent.target && pEvent.target.nodeType === 1) {
                    if (utils.tooltip.lastTrigger && utils.tooltip.lastTrigger.length) {
                        utils.tooltip.lastTrigger.removeAttr("aria-describedby");
                    }
                    const trigger$ = $(pEvent.target);
                    trigger$.attr("aria-describedby", "dynToolTip");
                    utils.tooltip.lastTrigger = trigger$;
                }
            },
            hide: () => {
                $("#dynToolTip").css("visibility", "hidden");
                // the tooltip is hidden again — drop the association so no element
                // keeps pointing at stale content
                if (utils.tooltip.lastTrigger && utils.tooltip.lastTrigger.length) {
                    utils.tooltip.lastTrigger.removeAttr("aria-describedby");
                    utils.tooltip.lastTrigger = null;
                }
            },
            remove: () => {
                $("#dynToolTip").remove();
            }
        },
        escapeHTML: (pStr) => {
            if (pStr === null || pStr === undefined) {
                return "";
            }
            if (typeof pStr === "object") {
                try {
                    pStr = JSON.stringify(pStr);
                } catch {
                    // do nothing
                }
            }
            return apex.util.escapeHTML(String(pStr));
        },
        loader: {
            start: (pId, pSetMinHeight) => {
                if (pSetMinHeight) {
                    $(pId).css("min-height", "100px");
                }
                apex.util.showSpinner($(pId));
            },
            stop: (pId, pRemoveMinHeight) => {
                if (pRemoveMinHeight) {
                    $(pId).css("min-height", "");
                }
                $(pId + " > .u-Processing").remove();
                $(pId + " > .ct-loader").remove();
            }
        },
        // null-equals-unset contract: an explicit null in any config layer means
        // "not provided", so the layer below fills it (region std defaults ->
        // element DEFAULTS -> CSS theme). jQuery's deep extend would otherwise let
        // a null leaf overwrite the layer below; jsonSaveExtend strips null leaves
        // from the incoming target before merging.
        stripNullLeaves: (pObj) => {
            if (pObj === null || typeof pObj !== "object" || Array.isArray(pObj)) {
                return pObj;
            }
            const result = {};
            Object.keys(pObj).forEach((key) => {
                const value = pObj[key];
                if (value !== null && typeof value !== "undefined") {
                    result[key] = utils.stripNullLeaves(value);
                }
            });
            return result;
        },
        jsonSaveExtend: (pSrcConfig, pTargetConfig) => {
            let finalConfig,
                tmpJSON = {};

            // try to parse config json when string or just set — an empty (or
            // blank) string is a legitimate "no config provided" (APEX hands
            // unfilled region attributes as ""), not a misconfiguration: skip
            // the parse so no error is logged and the standard config is used
            if (typeof pTargetConfig === "string") {
                if (pTargetConfig.trim() !== "") {
                    try {
                        tmpJSON = JSON.parse(pTargetConfig);
                    } catch (e) {
                        apex.debug.error({
                            module: "util.js",
                            msg: "Error while trying to parse targetConfig. Please check your Config JSON. Standard Config will be used.",
                            err: e,
                            targetConfig: pTargetConfig
                        });
                    }
                }
            } else {
                tmpJSON = $.extend(true, {}, pTargetConfig);
            }
            // null-equals-unset: null leaves in the target must not overwrite the
            // standard below them — see the stripNullLeaves member above
            tmpJSON = utils.stripNullLeaves(tmpJSON);
            // try to merge with standard if any attribute is missing
            try {
                finalConfig = $.extend(true, {}, pSrcConfig, tmpJSON);
            } catch (e) {
                finalConfig = $.extend(true, {}, pSrcConfig);
                apex.debug.error({
                    module: "util.js",
                    msg: "Error while trying to merge 2 JSONs into standard JSON if any attribute is missing. Please check your Config JSON. Standard Config will be used.",
                    err: e,
                    finalConfig: finalConfig
                });
            }
            return finalConfig;
        },
        getCssVarInPx: (pVarName, pElement = document.documentElement) => {
            const temp = document.createElement("div");
            temp.style.position = "absolute";
            temp.style.visibility = "hidden";
            temp.style.height = `var(${pVarName})`;

            pElement.appendChild(temp);
            const pixels = parseFloat(getComputedStyle(temp).height);
            pElement.removeChild(temp);

            return pixels;
        },
        // font-awesome class prefix — the single source for the FA-vs-image-url
        // check; getIcon$ and the badge/card/list items read utils.faSrcString
        faSrcString: "fa-",
        getIcon$: (pIcon, pAdditionalClasses, pIconColor, pId) => {
            const icon$ = $("<span></span>");

            if (pIcon.slice(0, utils.faSrcString.length) === utils.faSrcString) {
                icon$
                    .addClass("fa")
                    .addClass(pIcon)
                    .attr("id", pId)
                    .attr("aria-hidden", "true")
                    .css("color", pIconColor);
            } else {
                // image-URL branch — scheme guard (review SEC-3): normalize the
                // way the browser URL parser does (strip leading/trailing C0
                // controls + space, remove embedded tab/LF/CR) so the check
                // cannot be bypassed with whitespace-obfuscated values (the old
                // startsWith check could). data: stays allowed here — image data
                // URIs are legitimate icons; safeLinkUrl blocks data: for links.
                /* eslint-disable no-control-regex */
                const normalizedIcon = String(pIcon)
                    .replace(/^[\u0000-\u0020\u007F]+|[\u0000-\u0020\u007F]+$/g, "")
                    .replace(/[\u0009\u000A\u000D]/g, "");
                /* eslint-enable no-control-regex */
                const schemeMatch = normalizedIcon.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
                const scheme = schemeMatch ? schemeMatch[1].toLowerCase() : null;
                const safeIcon = (scheme === "javascript" || scheme === "vbscript") ? "" : pIcon;

                icon$.css("background-image", `url(${safeIcon})`);
            }
            icon$.addClass(pAdditionalClasses);
            return icon$;
        },
        printDOMMessage: {
            show: (pId, pText, pIcon, pColor) => {
                const div$ = $("<div>");
                // live region — the message is added dynamically and must be announced
                div$.attr("role", "status");
                if ($(pId).height() >= 150) {
                    const subDiv$ = $("<div></div>");
                    // decorative icon — the text next to it carries the meaning (aria-hidden is set by getIcon$)
                    const iconSpan$ = utils.getIcon$(pIcon || "fa-info-circle-o", "fa-2x");

                    iconSpan$.css("height", "32px")
                        .css("width", "32px")
                        .css("margin-bottom", "16px")
                        .css("color", pColor || "#D0D0D0");

                    subDiv$.append(iconSpan$);
                    const textSpan$ = $("<span></span>")
                        .text(pText)
                        .css("display", "block")
                        .css("color", "#707070")
                        .css("text-overflow", "ellipsis")
                        .css("overflow", "hidden")
                        .css("white-space", "nowrap")
                        .css("font-size", "12px");
                    div$
                        .css("margin", "12px")
                        .css("text-align", "center")
                        .css("padding", "10px 0")
                        .addClass("dom-info-message")
                        .append(subDiv$)
                        .append(textSpan$);
                } else {
                    // decorative icon — the text next to it carries the meaning (aria-hidden is set by getIcon$)
                    const iconSpan$ = utils.getIcon$(pIcon || "fa-info-circle-o");

                    iconSpan$.css("font-size", "22px")
                        .css("line-height", "26px")
                        .css("margin-right", "5px")
                        .css("color", pColor || "#D0D0D0");

                    const textSpan$ = $("<span></span>")
                        .text(pText)
                        .css("color", "#707070")
                        .css("text-overflow", "ellipsis")
                        .css("overflow", "hidden")
                        .css("white-space", "nowrap")
                        .css("font-size", "12px")
                        .css("line-height", "20px");

                    div$
                        .css("margin", "10px")
                        .css("text-align", "center")
                        .addClass("dom-info-message")
                        .append(iconSpan$)
                        .append(textSpan$);
                }
                $(pId).append(div$);
            },
            hide: (pId) => {
                $(pId).children(".dom-info-message").remove();
            }
        },
        noDataMessage: {
            show: (pId, pText) => {
                utils.printDOMMessage.show(pId, pText, "fa-search");
            },
            hide: (pId) => {
                utils.printDOMMessage.hide(pId);
            }
        },
        errorMessage: {
            show: (pId, pText) => {
                utils.printDOMMessage.show(pId, pText, "fa-exclamation-triangle", "#FFCB3D");
            },
            hide: (pId) => {
                utils.printDOMMessage.hide(pId);
            }
        }
    };
    // module alias — internal call sites use the shared utils directly
    const utils = root.RoWe.bida.utils;

    // -------------------------------------------------------------------
    // foundation extensions — host-aware helpers. NOT part of the external copy
    // contract above: they resolve the APEX host through the bare `apex` global
    // (demo harness: window.apex = bridge; inside APEX: the real apex global).
    // Assigned unconditionally (idempotent on double-load). utils now lives under
    // the dashboard-only RoWe.bida sub-namespace, so no other plug-in can collide
    // with it — each plug-in owns its own RoWe.<name>.utils, and RoWe itself is
    // just the merge-safe umbrella registry (root.RoWe = root.RoWe || {}).
    // -------------------------------------------------------------------
    // central logging: callers pass only the function name (fct) — the prefix
    // `${featureDetails.name} - ` and the featureDetails object are injected
    // here, so no call site has to repeat them. payload fields are passed
    // through unchanged (msg, err, data, ...). injected fields go LAST so they
    // win over same-named caller fields (Object.assign: source wins).
    root.RoWe.bida.utils.logInfo = (pObj) => {
        const payload = Object.assign({}, pObj, {
            fct: `${root.RoWe.bida.featureDetails.name} - ${pObj.fct}`,
            featureDetails: root.RoWe.bida.featureDetails
        });

        apex.debug.info(payload);
    };

    root.RoWe.bida.utils.logError = (pObj) => {
        const payload = Object.assign({}, pObj, {
            fct: `${root.RoWe.bida.featureDetails.name} - ${pObj.fct}`,
            featureDetails: root.RoWe.bida.featureDetails
        });

        apex.debug.error(payload);
    };

    root.RoWe.bida.utils.logWarn = (pObj) => {
        const payload = Object.assign({}, pObj, {
            fct: `${root.RoWe.bida.featureDetails.name} - ${pObj.fct}`,
            featureDetails: root.RoWe.bida.featureDetails
        });

        apex.debug.warn(payload);
    };

    root.RoWe.bida.utils.formatDate = (pDate, pFormat) => {
        const date = new Date(pDate);

        return apex.date.format(date, pFormat);
    };

    root.RoWe.bida.utils.getLanguage = () => {
        return apex.locale.getLanguage();
    };

    // canonical English message table — the single source of truth for the host
    // messages the dashboard uses: every key the code resolves through
    // getApexMessage MUST have its English fallback here (convention, see
    // .agents/workflows/text-messages.md) — the table is the checklist of
    // required messages, there is no second list
    const MESSAGE_DEFAULTS = {
        "APEX.DATEPICKER.TODAY": "Today",
        "APEX.DATEPICKER.NEXT_MONTH": "Next Month",
        "APEX.DATEPICKER.PREVIOUS_MONTH": "Previous Month",
        "APEXIR_RESET": "Reset",
        "APEX.GV.PREV_PAGE": "Previous",
        "APEX.GV.NEXT_PAGE": "Next",
        "APEXIR_HIGHLIGHT": "Highlight",
        "BIDA.LINK_SUFFIX": " link",
        "BIDA.SCROLLABLE_CONTENT": "Scrollable content, use the arrow keys to scroll",
        "BIDA.WORLD_MAP": "World map",
        "BIDA.HEATMAP_DESCRIPTION": "Calendar heatmap of daily values, last 12 months",
        "BIDA.MAP_POINT": "Map point"
    };

    // resolve an APEX app message through the host — when the message cannot be
    // translated, APEX returns the input string unchanged (the demo bridge returns
    // undefined for missing keys); validate the echo: if the returned string equals
    // the key, the message is missing — fall back to the English default (the UI
    // always shows readable text) and log ONE simple warning naming the key, so it
    // gets defined under Shared Components > Text Messages
    root.RoWe.bida.utils.getApexMessage = (pKey) => {
        const msg = apex.lang.getMessage(pKey);
        if (msg === pKey || msg == null) {
            root.RoWe.bida.utils.logWarn({
                fct: "getApexMessage",
                msg: `APEX message "${pKey}" is missing — define it under Shared Components > Text Messages`
            });
            return root.RoWe.bida.messageDefaults[pKey];
        }
        return msg;
    };

    // navigation-abort guard: was this AJAX error caused by the browser
    // navigating away (beforeunload fired / textStatus "abort" / the request
    // never completed) rather than by a genuine server or network failure?
    // the engine (getData region load, async item loads) and the note save /
    // map GeoJSON error paths suppress the user-facing error message for
    // navigation aborts — genuine failures still surface
    root.RoWe.bida.utils.isNavigationAbort = (pJqXHR, pTextStatus) => {
        return root.RoWe.bida.isPageUnloading === true ||
            pTextStatus === "abort" ||
            (pJqXHR && pJqXHR.status === 0 && pJqXHR.readyState === 0);
    };

    // dashboard-specific sub-namespace: bida.base is the element base class
    // defined below (host hooks live on the bare apex global now — no separate
    // RoWe.bida.host contract)
    // dashboard identity — merge-safe (first definition wins). featureDetails is
    // the dashboard's own identity (name/version/links/license), NOT a shared
    // util — it lives under the dashboard sub-namespace RoWe.bida, because it
    // depends on the dashboard implementation, while RoWe itself is generic.
    // The central logging helpers (logInfo/logWarn/logError) inject it into every payload.
    root.RoWe.bida = root.RoWe.bida || {};
    root.RoWe.bida.featureDetails = root.RoWe.bida.featureDetails || {
        name: "Material-BI-Dashboard",
        scriptVersion: "26.12.24",
        utilVersion: "26.12.14",
        url: "https://github.com/RonnyWeiss",
        url2: "https://linktr.ee/ronny.weiss",
        license: "MIT License"
    };
    // publish the canonical message table on the dashboard sub-namespace —
    // merge-safe (first definition wins); getApexMessage falls back to it when
    // the host has no translation, and the demo harness aliases it as its
    // jsMessages
    root.RoWe.bida.messageDefaults = root.RoWe.bida.messageDefaults || MESSAGE_DEFAULTS;
    if (root.RoWe.bida.base) {
        return; // already defined (double load) — keep the first definition
    }
    if (typeof HTMLElement === "undefined") {
        return; // no custom element support — RoWe.bida.utils is registered above; item files degrade to a clear error
    }

    let uidCounter = 0;

    // -----------------------------------------------------------------------
    // item frame attributes — the frame elements (title, subtext 1/2, options
    // links) are rendered by the base class (_renderItemFrame) from these
    // kebab-case attributes; every item element inherits them via
    // [...super.observedAttributes, ...own]. The engine resolves the value
    // precedence (item config -> region config -> defaults) and runs every
    // HTML-bearing field through its escape/sanitize gate BEFORE the attribute
    // is set — the element renders what it is given. Frame DOM order inside
    // the element: [item-title, item-subtext-1, content container,
    // item-subtext-2, item-options-link, item-options-link-top] — the options
    // links are absolutely positioned, anchored to the element box
    // (.bida-item-element, css/grid.css).
    // -----------------------------------------------------------------------
    const ITEM_FRAME_ATTRIBUTES = [
        "item-title",
        "item-title-back-color",
        "item-title-color",
        "item-title-icon",
        "item-title-icon-color",
        "item-subtext-1",
        "item-subtext-2",
        "item-options-link",
        "item-options-link-back-color",
        "item-options-link-color",
        "item-options-link-icon",
        "item-options-link-top",
        "item-options-link-top-back-color",
        "item-options-link-top-color",
        "item-options-link-top-icon"
    ];

    class BidaItemElement extends HTMLElement {
        static get observedAttributes() {
            // the item frame attributes — subclasses spread super.observedAttributes
            // and append their own scalar attributes
            return ITEM_FRAME_ATTRIBUTES;
        }

        constructor() {
            super();
            // the custom element spec forbids the constructor from adding
            // attributes or child nodes to the element being constructed —
            // doing so makes Chromium throw NotSupportedError ("The result must
            // not have attributes/children") and the element is never upgraded
            // (stays an HTMLUnknownElement). The constructor therefore only
            // assigns instance properties; the DOM setup (element class +
            // content container attachment) happens in connectedCallback.
            // content container — the subclass _renderBody() renders the item
            // content into this div; the base class owns the container (it is
            // never wiped) and the frame nodes around it (title, subtexts,
            // options links). Created detached here, attached on connect.
            this._contentContainer = document.createElement("div");
            this._contentContainer.className = "bida-item-element-content";
            // error/no-data state — null = normal content; set by
            // showErrorMessage/showNoDataMessage, cleared by clearStateMessage
            // (the engine calls it on every drawItemRegionContent). The _render
            // template checks the flag: a pending render can never resurrect
            // stale content while a state message is active.
            this._stateMessage = null;
            // stable per-instance id, used for internal svg/filter/hands ids
            this._uid = "bida-item-" + (++uidCounter);
            // timer registry — everything is cleared on disconnect
            this._timers = [];
            this._timeouts = [];
            // render queue state
            this._renderScheduled = false;
            this._lastWidth = -1;
            this._lastHeight = -1;
            this._resizeObserver = null;
            this._resizeDebounce = null;
            this._visibilityHandler = null;
            // per-element error path — injected by the dashboard adapter (it closes
            // over the item wrapper + region config). Host-aware helpers (logInfo,
            // logWarn, logError, formatDate, getLanguage, getApexMessage) live on
            // window.RoWe.bida.utils and resolve the APEX host through the bare apex global.
            this.onRenderError = null;
            // complex payload channels — arrive via setData()/setConfig() (never as
            // attributes); _render() reads this._data / this._config
            this._data = null;
            this._config = null;
            // structure-key cache for the in-place-update subclasses
            // (clock/chart/calendar/map) — see _structureKeyChanged
            this._structureKey = null;
        }

        // -------------------------------------------------------------------
        // custom element lifecycle — final; subclasses override with super() call
        // -------------------------------------------------------------------
        connectedCallback() {
            // element box — display:block + position:relative anchors the
            // absolutely positioned options links deterministically to the item
            // (css rule .bida-item-element in css/grid.css). The DOM setup
            // lives here (not in the constructor) — see the constructor comment.
            this.classList.add("bida-item-element");
            if (this._contentContainer.parentNode !== this) {
                this.appendChild(this._contentContainer);
            }
            this._bindVisibility();
            this._observeResize();
            this._scheduleRender();
        }

        disconnectedCallback() {
            this._clearAllTimers();
            this._unbindVisibility();
            this._unobserveResize();
            // the structure-key cache dies with the element — a re-connect takes
            // the full-rebuild path
            this._structureKey = null;
            this._teardown();
        }

        attributeChangedCallback(pName, pOldValue, pNewValue) {
            // only react to real changes — the parser fires once per initial attribute
            if (pOldValue !== pNewValue) {
                this._scheduleRender();
            }
        }

        // -------------------------------------------------------------------
        // payload channels — complex JSON data/options arrive here, NOT as
        // attributes (scalars stay reactive attributes). The adapter hands over
        // the live object; every call stores it and schedules a render (no payload
        // cache/comparison — refresh paths reconcile at the engine level, so a
        // stored payload is always the final one). null/undefined clears the
        // channel → the element renders its no-data/empty state. The microtask
        // coalescing (_scheduleRender) still batches setData + setConfig +
        // attribute writes of one tick into ONE render. _render() reads
        // this._data / this._config.
        // -------------------------------------------------------------------
        setData(pData) {
            this._data = pData === undefined ? null : pData;
            this._scheduleRender();
        }

        setConfig(pConfig) {
            this._config = pConfig === undefined ? null : pConfig;
            this._scheduleRender();
        }

        // -------------------------------------------------------------------
        // subclass hooks
        // -------------------------------------------------------------------
        // render template — frame first, then the item content (or the
        // error/no-data state message). Subclasses implement _renderBody();
        // the frame nodes around the content container are rendered by
        // _renderItemFrame().
        _render() {
            this._renderItemFrame();
            if (this._stateMessage !== null) {
                this._renderStateMessage();
            } else {
                // the state path pins the container height (see _renderStateMessage)
                // — clear it so the subclass _renderBody stays the single source
                // of truth for the content geometry again
                this._contentContainer.style.height = "";
                this._renderBody();
            }
        }

        // subclass must implement: renders/re-renders the item CONTENT into
        // this._contentContainer — wipe the CONTAINER's children (never the
        // element's children; the base owns the container and the frame nodes)
        _renderBody() {
            throw new Error("BidaItemElement: subclass must implement _renderBody()");
        }
        // called when the tab becomes hidden / visible again (default: no-op)
        _pause() {}
        _resume() {}
        // called from disconnectedCallback — reset instance state so a re-connect rebuilds
        _teardown() {}
        // default: debounced, only re-renders when the box actually changed size
        _onResize() {
            this._debounceResize(() => {
                const width = this.clientWidth,
                    height = this.clientHeight;

                if (width !== this._lastWidth || height !== this._lastHeight) {
                    this._lastWidth = width;
                    this._lastHeight = height;
                    this._scheduleRender();
                }
            });
        }

        // -------------------------------------------------------------------
        // shared helpers for the item elements
        // -------------------------------------------------------------------
        // wipe the content container's children — subclass _renderBody() full
        // rebuilds start with this; the base class owns the container and the
        // frame nodes around it
        _wipeContent() {
            while (this._contentContainer.firstChild) {
                this._contentContainer.removeChild(this._contentContainer.firstChild);
            }
        }

        // payload shape guard — a malformed setData() payload must not break the
        // whole dashboard: the render code always gets a (possibly empty) array
        _dataAsArray() {
            return Array.isArray(this._data) ? this._data : [];
        }

        // config merge — the engine-resolved options (this._config) win per leaf,
        // the element's internal DEFAULTS fill every missing group (deep merge,
        // same precedence as the engine's own config merge). The null-equals-unset
        // contract lives in utils.jsonSaveExtend (null leaves are stripped there),
        // so explicit nulls in the resolved config fall through to the DEFAULTS.
        _mergeConfig(pDefaults) {
            return utils.jsonSaveExtend(pDefaults, this._config);
        }

        // structure-key gate — call UNCONDITIONALLY when the structure key is
        // computed: returns true when the key changed (full rebuild path), false
        // when the structure is unchanged (in-place update path). The
        // unconditional call keeps the stored key current even when a
        // library-instance guard would short-circuit the condition
        _structureKeyChanged(pKey) {
            const changed = this._structureKey !== pKey;
            this._structureKey = pKey;
            return changed;
        }

        // resize debounce skeleton — one pending callback per size-change burst
        // (used by the base default and the calendar/chart/map overrides)
        _debounceResize(pFn) {
            this._clearDebounce();
            this._resizeDebounce = this._setTimeout(() => {
                this._resizeDebounce = null;
                pFn();
            }, 50);
        }

        // activation keys for role=button elements — Enter/Space trigger the
        // action (Space must not scroll the page)
        _bindActivationKey(pJq$, pFn) {
            pJq$.on("keydown", (pEvent) => {
                if (pEvent.key === "Enter" || pEvent.key === " ") {
                    pEvent.preventDefault(); // space must not scroll the page
                    pFn();
                }
            });
        }

        // font-awesome prefix check — one implementation for the icon rendering
        _isFaIcon(pIcon) {
            return utils.isDefinedAndNotNull(pIcon) && pIcon.slice(0, utils.faSrcString.length) === utils.faSrcString;
        }

        // icon node — shared by badge/card/list: getIcon$ builds the node (fa
        // class vs image-URL background). pOpts: { icon, text, textInIcon,
        // textClass, iconClass, imageClass, color, backColor } — text/imageClass
        // apply to the image branch only (the fa branch is decorative, the
        // surrounding title/value carries the meaning); color/iconClass/backColor
        // apply when defined — the callers resolve branch-dependent values (e.g.
        // the fa-branch theme fallback) before passing them. textInIcon: the text
        // html goes directly into the icon span (badge model); otherwise a nested
        // span with textClass (card/list model)
        getBidaIcon$(pOpts) {
            const hasIcon = utils.isDefinedAndNotNull(pOpts.icon);
            const isFa = this._isFaIcon(pOpts.icon);
            const icon$ = hasIcon ? utils.getIcon$(pOpts.icon) : $("<span></span>");
            if (!isFa) {
                if (utils.isDefinedAndNotNull(pOpts.text)) {
                    if (pOpts.textInIcon) {
                        icon$.html(pOpts.text);
                    } else {
                        icon$.append($("<span></span>").addClass(pOpts.textClass).html(pOpts.text));
                    }
                }
                if (utils.isDefinedAndNotNull(pOpts.imageClass)) {
                    icon$.addClass(pOpts.imageClass);
                }
            }
            if (utils.isDefinedAndNotNull(pOpts.backColor)) {
                icon$.css("background-color", pOpts.backColor);
            }
            if (utils.isDefinedAndNotNull(pOpts.iconClass)) {
                icon$.addClass(pOpts.iconClass);
            }
            if (utils.isDefinedAndNotNull(pOpts.color)) {
                icon$.css("color", pOpts.color);
            }
            return icon$;
        }

        // tooltip HTML skeleton — shared by the chart/heatmap/calendar tooltip
        // builders: root div > row children > outerHTML string; raw HTML fields
        // are appended as-is (the engine gate sanitized them upstream)
        _tooltipHtml(pRootClass, pRows) {
            const root$ = $("<div></div>");
            if (utils.isDefinedAndNotNull(pRootClass)) {
                root$.addClass(pRootClass);
            }
            pRows.forEach((pRow) => root$.append(pRow));
            return root$[0].outerHTML;
        }

        // -------------------------------------------------------------------
        // attribute readers — missing/empty attribute falls back to the default
        // -------------------------------------------------------------------
        _attrStr(pName, pDefault) {
            const value = this.getAttribute(pName);
            if (value === null || value === "") {
                return (typeof pDefault === "undefined") ? null : pDefault;
            }
            return value;
        }

        _attrNum(pName, pDefault) {
            const value = this._attrStr(pName);
            if (value === null) {
                return pDefault;
            }
            const parsed = parseFloat(value);
            return isNaN(parsed) ? pDefault : parsed;
        }

        _attrBool(pName, pDefault) {
            const value = this._attrStr(pName);
            if (value === null) {
                return pDefault;
            }
            return value === "true" || value === "1";
        }

        // -------------------------------------------------------------------
        // item frame — title, subtext 1/2, options links, rendered from the
        // item-* attributes (see ITEM_FRAME_ATTRIBUTES). Every frame node is
        // get-or-create + reconciled in place: the attribute is the single
        // source of truth, an absent/empty attribute removes the stale node.
        // The engine resolves the value precedence (item -> region -> defaults)
        // and gates the HTML before the attributes are set — the element
        // renders what it is given. Frame DOM order: [title, subtext-1,
        // content container, subtext-2, options-link, options-link-top].
        // -------------------------------------------------------------------
        _renderItemFrame() {
            this._renderFrameTitle();
            this._renderFrameSubtext(1);
            this._renderFrameSubtext(2);
            this._renderFrameOptionsLink("item-options-link", "bida-item-options-link");
            this._renderFrameOptionsLink("item-options-link-top", "bida-item-options-link-top");
        }

        // title — the item-title attribute carries the gated HTML; the engine
        // resolved backColor/color/icon/iconColor (item -> region precedence)
        _renderFrameTitle() {
            const titleValue = this._attrStr("item-title");
            const title$ = $(this).children(".bida-item-title");
            if (titleValue === null) {
                // attribute absent/empty → remove the stale node (reconciliation)
                title$.remove();
                return;
            }
            const titleNode$ = title$.length > 0 ? title$ : $("<div></div>").addClass("bida-item-title");
            // css(null) is a no-op — matches the legacy `pBackColor || std.backColor`
            // resolution (the engine already applied the precedence)
            titleNode$
                .css("background-color", this._attrStr("item-title-back-color"))
                .css("color", this._attrStr("item-title-color"));
            const titleText$ = $("<span></span>")
                .addClass("bida-item-title-text")
                .addClass("truncate-text");

            // HTML-bearing — gated in the engine (escapeOrSanitizeHTML) before
            // the attribute is set; rendered as-is
            titleText$
                .html(this._attrStr("item-title"))
                .attr("title", titleText$.text());
            titleNode$.html(titleText$);
            // title icon — getIcon$ handles font icons (fa-*) and image urls
            const titleIcon = this._attrStr("item-title-icon");
            if (utils.isDefinedAndNotNull(titleIcon)) {
                const titleIcon$ = utils.getIcon$(titleIcon, "bida-item-title-icon", this._attrStr("item-title-icon-color"));
                titleText$.prepend(titleIcon$);
            }
            // the title is always the first child of the element
            $(this).prepend(titleNode$);
        }

        // subtext 1/2 (pPosition) — the item-subtext-1/-2 attributes carry the
        // gated HTML; placement mirrors the legacy drawSubText: subtext 1 sits
        // directly below the title (or at the top when there is no title),
        // subtext 2 is appended (end of the element — after the content
        // container)
        _renderFrameSubtext(pPosition) {
            const attributeName = "item-subtext-" + pPosition,
                subtextValue = this._attrStr(attributeName);
            const subtextClass = "bida-item-subtext-" + pPosition;
            const subtext$ = $(this).children("." + subtextClass);
            if (subtextValue === null) {
                // attribute absent/empty → remove the stale node (reconciliation)
                subtext$.remove();
                return;
            }
            const subtextNode$ = subtext$.length > 0 ? subtext$ : $("<div></div>").addClass(subtextClass);
            const subtextText$ = $("<span></span>")
                .addClass("bida-item-subtext-text")
                .addClass("bida-item-subtext-text-" + pPosition)
                .addClass("truncate-text");

            // HTML-bearing — gated in the engine before the attribute is set
            subtextText$.html(subtextValue);
            subtextNode$
                .html(subtextText$)
                .attr("title", subtextText$.text());
            if (pPosition === 2) {
                // legacy parity: the subtext-2 "finished" marker (no css
                // references it, but external consumer css might)
                subtextNode$.addClass("bida-item-subtext-2-fin");
            }
            if (pPosition === 1) {
                const title$ = $(this).children(".bida-item-title").first();
                if (title$.length > 0) {
                    subtextNode$.insertAfter(title$);
                } else {
                    $(this).prepend(subtextNode$);
                }
            } else {
                $(this).append(subtextNode$);
            }
        }

        // options link (bottom + top) — pHrefAttributeName carries the href
        // (a plain URL, NOT HTML-gated); the back-color/color/icon attributes
        // carry the engine-resolved values. The link is only rendered when the
        // href attribute is present; the accessible name is built from the
        // rendered title text (tag-stripped), fallback: the href.
        _renderFrameOptionsLink(pHrefAttributeName, pClass) {
            const hrefValue = this._attrStr(pHrefAttributeName);
            const optionsLink$ = $(this).children("." + pClass);
            // safe-href gate (review SEC-1): the options-link href is a plain
            // attribute value — executable schemes are blocked; absent, empty or
            // blocked → remove the stale node (reconciliation)
            const safeHref = utils.safeLinkUrl(hrefValue);
            if (!safeHref) {
                optionsLink$.remove();
                return;
            }
            const optionsLinkNode$ = optionsLink$.length > 0 ? optionsLink$ : $("<a></a>").addClass(pClass);
            optionsLinkNode$.attr("href", safeHref);
            // icon-only link — name it after the item title (tag-stripped; the
            // legacy engine used the raw title HTML here), fallback: the href
            const titleText$ = $(this).children(".bida-item-title").first();
            const titleText = titleText$.length > 0 ? titleText$.text() : "";
            optionsLinkNode$.attr("aria-label", (titleText || hrefValue) + utils.getApexMessage("BIDA.LINK_SUFFIX"));
            // css(null) is a no-op — the engine already applied the precedence
            optionsLinkNode$.css("background-color", this._attrStr(pHrefAttributeName + "-back-color"));
            // icon — getIcon$ handles font icons (fa-*) and image urls. The link is
            // icon-only: reconcile the icon (drop any stale one BEFORE appending) so
            // repeated renders never stack icons — moving an item with the sortable
            // fires disconnected/connected on the element, which re-renders it, and an
            // unreconciled append would add one more icon per move.
            optionsLinkNode$.children(".bida-item-options-link-icon").remove();
            const iconValue = this._attrStr(pHrefAttributeName + "-icon");
            if (utils.isDefinedAndNotNull(iconValue)) {
                const optionsIcon$ = utils.getIcon$(iconValue, "bida-item-options-link-icon", this._attrStr(pHrefAttributeName + "-color"));
                optionsLinkNode$.append(optionsIcon$);
            }
            $(this).append(optionsLinkNode$);
        }

        // -------------------------------------------------------------------
        // content height — mirrors the legacy engine getInnerHeight arithmetic
        // 1:1: the full item height (item-height attribute) minus the frame
        // node heights (outerHeight incl. margin; the per-node "-1" quirk is
        // preserved). Measured while connected — outerHeight forces layout, so
        // the just-rendered frame nodes measure correctly. null when the
        // item-height attribute is absent — subclasses fall back to their
        // internal default (e.g. clock DEFAULTS.itemHeight).
        // -------------------------------------------------------------------
        get _contentHeight() {
            const fullHeight = this._attrNum("item-height", null);
            if (fullHeight === null) {
                return null;
            }
            let contentHeight = fullHeight;
            // the col's own border eats into its content box (the col is
            // border-box): when the col carries a themed border (e.g.
            // --ut-component-border-width inside APEX resolves to 1px, 0 in the
            // harness), an element that fills its item-height box would push the
            // col past its min-height — and the row-span quantization
            // (ceil((h+gap)/unit)) would turn that overflow into uneven gaps /
            // post-load jumps. Subtract the col's vertical border here so the
            // element fills the content box and every col lands exactly on its
            // declared min-height, whatever the theme's border width is.
            contentHeight -= this._colBorderHeight();
            // subtract every frame node height — the measure order mirrors
            // getInnerHeight (title, subtext 1, subtext 2 = DOM order)
            const frameNode$ = $(this).children(".bida-item-title, .bida-item-subtext-1, .bida-item-subtext-2");
            frameNode$.each(function () {
                contentHeight = Math.floor(contentHeight - $(this).outerHeight(true)) - 1;
            });
            return contentHeight;
        }

        // vertical border of the parent col (.bida-container-item) — 0 when the
        // element is mounted standalone (no col parent), e.g. harness previews
        _colBorderHeight() {
            const parent = this.parentElement;
            if (!parent || !parent.classList || !parent.classList.contains("bida-container-item")) {
                return 0;
            }
            const cs = getComputedStyle(parent);
            return (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
        }

        // -------------------------------------------------------------------
        // error / no-data state — element-internal: the content container shows
        // the message instead of the item content; the frame (title/subtext)
        // survives as container siblings. The engine routes
        // showItemErrorMessage/showItemNoDataMessage here when the element
        // exists. The _render template checks this._stateMessage — a pending
        // render can never resurrect stale content while a state message is
        // active; the engine clears it on every drawItemRegionContent.
        // -------------------------------------------------------------------
        showErrorMessage(pMessage) {
            this._stateMessage = { type: "error", message: pMessage };
            this._scheduleRender();
        }

        showNoDataMessage(pMessage) {
            this._stateMessage = { type: "nodata", message: pMessage };
            this._scheduleRender();
        }

        clearStateMessage() {
            if (this._stateMessage !== null) {
                this._stateMessage = null;
                // the state message emptied the content container — subclasses
                // that update in place when their structure key is unchanged
                // (chart/clock/calendar/map keep their library instance + DOM)
                // would now update DETACHED nodes, so reset the key: the next
                // _renderBody() takes the full-rebuild path (wipe + recreate).
                // Contract: structure-key caching subclasses store the key as
                // this._structureKey (they all do).
                this._structureKey = null;
                this._scheduleRender();
            }
        }

        _renderStateMessage() {
            // clear-then-show, container-scoped: printDOMMessage only APPENDS,
            // so the container is emptied first — the message REPLACES the item
            // content while the frame survives. The normal content height is
            // applied by the subclass _renderBody on its inner node (wiped in
            // the state path) — pin the container to the same _contentHeight so
            // the element box keeps the item geometry: the bottom-anchored
            // options links stay at the item corner instead of drifting up with
            // the collapsed content box.
            $(this._contentContainer).empty();
            const contentHeight = this._contentHeight;
            if (contentHeight !== null) {
                this._contentContainer.style.height = contentHeight + "px";
            }
            if (this._stateMessage.type === "error") {
                utils.errorMessage.show(this._contentContainer, this._stateMessage.message);
            } else {
                utils.noDataMessage.show(this._contentContainer, this._stateMessage.message);
            }
        }

        // -------------------------------------------------------------------
        // shared render helpers
        // -------------------------------------------------------------------
        // the item's root content div — the standard mount point inside the
        // content container (clock/map append their svg directly instead —
        // documented exception)
        getRootDiv$(pClassName, pId) {
            const root$ = $("<div></div>");
            if (pClassName) {
                root$.addClass(pClassName);
            }
            if (pId) {
                root$.attr("id", pId);
            }
            this._contentContainer.appendChild(root$[0]);
            return root$;
        }

        // -------------------------------------------------------------------
        // shared overflow styling — items with scrollable content (html, list,
        // card, table, calendar) call this with their scroll container: scroll
        // fade gradient + keyboard reachability only when the content actually
        // overflows the fixed height
        // -------------------------------------------------------------------
        _overflowStyling(pEl$) {
            pEl$.addClass("bida-item-div-overflow");
            const innerHeight = pEl$.innerHeight(),
                scrollHeight = pEl$[0].scrollHeight;

            // only content that actually overflows needs to be keyboard reachable —
            // a non-scrolling element would be a dead tab stop for keyboard users
            if (scrollHeight > innerHeight) {
                pEl$
                    .attr("tabindex", "0")
                    .attr("role", "region")
                    .attr("aria-label", utils.getApexMessage("BIDA.SCROLLABLE_CONTENT"));
            }
            pEl$.on("scroll", () => {
                if (pEl$.scrollTop() + pEl$.innerHeight() >= pEl$[0].scrollHeight) {
                    pEl$.addClass("bida-item-div-overflow-hidden");
                } else {
                    pEl$.removeClass("bida-item-div-overflow-hidden");
                }
            });
            if (innerHeight >= scrollHeight && scrollHeight !== 0) {
                pEl$.addClass("bida-item-div-overflow-hidden");
            }
        }

        // -------------------------------------------------------------------
        // timer registry — everything is cleared on disconnect
        // -------------------------------------------------------------------
        _setInterval(pFn, pMs) {
            const id = setInterval(pFn, pMs);
            this._timers.push(id);
            return id;
        }

        _clearInterval(pId) {
            clearInterval(pId);
            const idx = this._timers.indexOf(pId);
            if (idx !== -1) {
                this._timers.splice(idx, 1);
            }
        }

        _setTimeout(pFn, pMs) {
            const id = setTimeout(pFn, pMs);
            this._timeouts.push(id);
            return id;
        }

        _clearTimeout(pId) {
            clearTimeout(pId);
            const idx = this._timeouts.indexOf(pId);
            if (idx !== -1) {
                this._timeouts.splice(idx, 1);
            }
        }

        _clearDebounce() {
            if (this._resizeDebounce !== null) {
                this._clearTimeout(this._resizeDebounce);
                this._resizeDebounce = null;
            }
        }

        _clearAllTimers() {
            this._timers.forEach((pId) => clearInterval(pId));
            this._timers = [];
            this._timeouts.forEach((pId) => clearTimeout(pId));
            this._timeouts = [];
            this._clearDebounce();
        }

        // -------------------------------------------------------------------
        // render queue — one render per attribute batch (microtask coalescing)
        // -------------------------------------------------------------------
        _scheduleRender() {
            if (this._renderScheduled) {
                return;
            }
            this._renderScheduled = true;
            queueMicrotask(() => {
                this._renderScheduled = false;
                if (this.isConnected) {
                    this._renderSafe();
                }
            });
        }

        _renderSafe() {
            try {
                this._render();
                // track the rendered box so the resize guard doesn't loop
                this._lastWidth = this.clientWidth;
                this._lastHeight = this.clientHeight;
            } catch (e) {
                this._handleRenderError(e);
            }
        }

        _handleRenderError(pError) {
            utils.logError({
                fct: "_handleRenderError",
                msg: "Error while trying to render item " + this._uid,
                err: pError,
                uid: this._uid
            });
            if (typeof this.onRenderError === "function") {
                this.onRenderError(pError);
            }
        }

        // -------------------------------------------------------------------
        // tab visibility — central listener, per-element _pause/_resume hooks
        // -------------------------------------------------------------------
        _bindVisibility() {
            if (this._visibilityHandler === null) {
                this._visibilityHandler = () => {
                    if (document.hidden) {
                        this._pause();
                    } else {
                        this._resume();
                    }
                };
                document.addEventListener("visibilitychange", this._visibilityHandler);
            }
        }

        _unbindVisibility() {
            if (this._visibilityHandler !== null) {
                document.removeEventListener("visibilitychange", this._visibilityHandler);
                this._visibilityHandler = null;
            }
        }

        // -------------------------------------------------------------------
        // resize observation — central ResizeObserver, debounced _onResize
        // -------------------------------------------------------------------
        _observeResize() {
            if (typeof ResizeObserver === "undefined" || this._resizeObserver !== null) {
                return;
            }
            this._resizeObserver = new ResizeObserver(() => {
                // frame-metric guard: the element box must never exceed the
                // item-height attribute (the col's min-height contract). A late
                // frame-metric change (webfont swap in the APEX theme) makes the
                // frame taller after the content height was derived — the element
                // would overflow its box and the grid would push every row below
                // down (the "items jump a few px after load" symptom). When the
                // box grew past the attribute, re-render so the subclass re-derives
                // _contentHeight from the now-taller frame and re-fits the content.
                const target = this._attrNum("item-height", null);
                if (target !== null && this.offsetHeight > target) {
                    this._scheduleRender();
                }
                this._onResize();
            });
            this._resizeObserver.observe(this);
        }

        _unobserveResize() {
            if (this._resizeObserver !== null) {
                this._resizeObserver.disconnect();
                this._resizeObserver = null;
            }
        }

    }

    root.RoWe.bida.base = BidaItemElement;

    // -----------------------------------------------------------------------
    // generic frame element — <rw-bida-item-frame>: the FALLBACK frame owner for
    // item regions that have NO specific item web component (unknown itemType, a
    // feature-gated type whose feature is disabled, or missing itemData). The
    // engine creates it from the showItemErrorMessage/showItemNoDataMessage
    // fallback (js/script.js createGenericFrameElement) so the item frame
    // (title/subtext/options links) survives error and no-data states instead of
    // vanishing together with the missing content element. It renders the frame
    // (inherited from the base class) + the state message; it has no item content
    // of its own, so _renderBody keeps the content container empty.
    // -----------------------------------------------------------------------
    if (typeof customElements !== "undefined" && !customElements.get("rw-bida-item-frame")) {
        class BidaItemFrameElement extends BidaItemElement {
            // no item content — only the frame (base class) and the state message
            // (error/no-data, rendered by the base _render template) are shown
            _renderBody() {
                $(this._contentContainer).empty();
            }
        }
        customElements.define("rw-bida-item-frame", BidaItemFrameElement);
    }
})(window);
