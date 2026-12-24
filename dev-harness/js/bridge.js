const bridge = {
    debug: {
        logLevel: 0,
        // rest parameters instead of `arguments` — the methods below are arrow
        // functions, which have no own `arguments` binding (referencing it would
        // throw a ReferenceError on every call)
        info: (...args) => {
            if (bridge.debug.logLevel > 3) {
                console.info(...args);
            }
        },
        debug: (...args) => {
            if (bridge.debug.logLevel > 4) {
                console.debug(...args);
            }
        },
        error: (...args) => {
            console.error(...args);
        },
        warn: (...args) => {
            console.warn(...args);
        }
    },
    util: {
        showSpinner: (pObj) => {
            // define loader
            const faLoader = $("<div></div>");
            faLoader.attr("id", "loader" + $(pObj).attr("id"));
            faLoader.addClass("ct-loader");
            faLoader.css("display", "block");
            faLoader.css("margin", "0 auto");
            faLoader.css("text-align", "center");
            faLoader.css("padding", "10px");
            faLoader.css("position", "absolute");
            faLoader.css("top", "calc(50% - 42px)");
            faLoader.css("left", "calc(50% - 42px)");

            const faLoaderSpan = $("<span></span>");
            faLoaderSpan.css("background", "rgba(121,121,121,0.6)");
            faLoaderSpan.css("border-radius", "100%");
            faLoaderSpan.css("width", "42px");
            faLoaderSpan.css("height", "42px");
            faLoaderSpan.css("display", "inline-block");

            // define refresh icon with animation
            const faRefresh = $("<i></i>");
            faRefresh.addClass("fa fa-refresh fa-lg fa-anim-spin");

            faRefresh.css("padding", "5px");
            faRefresh.css("color", "white");
            // append loader
            faLoader.append(faLoaderSpan);
            faLoaderSpan.append(faRefresh);
            $(pObj).append(faLoader);
        },
        escapeHTML: (str) => {
            str = String(str);
            return str
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#x27;")
                .replace(/\//g, "&#x2F;");
        }
    },
    server: {
        plugin: (ajaxID, pItems, pOptions) => {
            bridge.debug.debug({
                "ajaxID": ajaxID,
                "pItems": pItems,
                "pOptions": pOptions
            });
            ajaxCall(ajaxID, pItems, pOptions);
        },
        pluginUrl: (ajaxID, pItems) => {
            // here must the url be returned that make it possible for the plug-in
            // to load images by id that are given by pItems — this feature is used
            // only when use unleash rte plug-in and images should be load by this
            // build feature in other frameworks then APEX this make IMHO no sense
            // so this will never be called
            bridge.debug.debug({
                "ajaxID": ajaxID,
                "pItems": pItems
            });
        },
        chunk: (pString) => {
            // apex.server.chunk only avail on APEX 18.2+
            const splitSize = 8000;
            let tmpSplit,
                retArr = [];
            if (pString.length > splitSize) {
                for (retArr = [], tmpSplit = 0; tmpSplit < pString.length;) { retArr.push(pString.substr(tmpSplit, splitSize)), tmpSplit += splitSize; }
                return retArr;
            }
            retArr.push(pString);
            return retArr;
        }
    },
    locale: {
        getLanguage: () => {
            return navigator.language || navigator.userLanguage || "en";
        },
        getAbbrevMonthNames: () => {
            return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        },
        getAbbrevDayNames: () => {
            return ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
        },
        getSettings: () => {
            return {
                calendar: {
                    startOfWeek: "monday"
                }
            };
        }
    },
    lang: {
        getMessage: (str) => {
            if (typeof jsMessages !== "undefined") {
                return jsMessages[str];
            } else {
                return str;
            }
        }
    },
    date: {
        format: (pDate, pFormat) => {
            return pDate.toLocaleDateString();
        }
    },
    region: (() => {
        // emulate apex.region (APEX 21.2+): create() registers a region
        // implementation under the region static ID, the accessor
        // apex.region(id) returns it — custom methods (refreshItem,
        // enableSort, ...) are part of the returned interface, exactly
        // like in APEX
        const regionMap = {};
        const regionAccessor = (pRegionID) => regionMap[pRegionID];
        regionAccessor.create = (pRegionID, pRegionImpl) => {
            regionMap[pRegionID] = pRegionImpl;
        };
        regionAccessor.isRegion = (pRegionID) => Object.prototype.hasOwnProperty.call(regionMap, pRegionID);
        regionAccessor.destroy = (pRegionID) => {
            delete regionMap[pRegionID];
        };
        return regionAccessor;
    })(),
    navigation: {
        // emulate apex.navigation — APEX redirect navigates the current page;
        // the demo harness behaves the same (host-faithful)
        redirect: (pUrl) => {
            window.location.href = pUrl;
        }
    },
    message: {
        // emulate apex.message — APEX shows page-level error notifications; the
        // demo host routes them to the console (the note-save error path only
        // fires on a genuine AJAX failure — the demo ajaxCall never fires
        // pOptions.error)
        clearErrors: () => {},
        showErrors: (pErrors) => {
            (pErrors || []).forEach((entry) => {
                console.error(entry);
            });
        }
    }
};
