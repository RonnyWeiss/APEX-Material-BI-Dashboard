// js/items/calendar.js — <rw-bida-item-calendar>: the calendar item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Complex options arrive via the inherited payload channels: the dashboard core
// (js/script.js, drawCalendar adapter) resolves the config precedence (per-item
// itemConfig → region calendar options → hardcoded defaults, via
// setObjectParameter) and the host locale/message strings there — the element
// never touches host APIs; the events arrive via setData(), the resolved
// options via setConfig(). The HTML-bearing event fields (title,
// extendedProps.details) are sanitized through the engine's escape/sanitize
// gate (escapeOrSanitizeHTML) BEFORE the events reach the element, so the
// element renders the given HTML as-is and stays host-agnostic.
//
//   <rw-bida-item-calendar item-height="400"></rw-bida-item-calendar>
//   // el.setData([{title:"Event", start:"2026-12-08"}]); el.setConfig({viewType:"dayGridMonth"});
//
// Option transport (see .agents/rules/complex-attributes.md):
//   setData(events) — FullCalendar event objects (title and
//     extendedProps.details arrive pre-sanitized)
//   setConfig(options) — resolved calendar options: eventLimitPerDay,
//     displayTime, hours12, timeGridStartTime, viewType, locale, todayLabel,
//     nextMonthLabel, prevMonthLabel
//   attributes (kebab-case, scalars only): item-height, oversize
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js
//
// Requires the vendored FullCalendar global (window.FullCalendar) — the same
// load order as the engine (vendor libs first).

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-calendar")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-calendar requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // getIcon$, tooltip, link, ... (js/base.js)
    const utils = window.RoWe.utils;
    // standalone defaults — the canonical source for these options (the engine
    // carries no duplicate); the adapter passes the fully resolved options as the
    // `config` attribute, the internal DEFAULTS only fill what is missing
    const DEFAULTS = {
        eventLimitPerDay: 2,
        viewType: "dayGridMonth",
        displayTime: true,
        hours12: false,
        timeGridStartTime: "06:00:00",
        // default color for events without one — FullCalendar's native eventColor
        // option: events carrying their own color override it, uncolored events
        // get the theme palette primary (var resolves through the custom property)
        eventColor: "var(--ut-palette-primary)"
    };
    // the FullCalendar view types the item supports — an unknown viewType
    // falls back to dayGridMonth (legacy possibleTypes check)
    const possibleTypes = ["dayGridMonth", "dayGridWeek", "timeGridWeek", "listWeek", "listMonth", "listDay"];

    class RwBidaItemCalendar extends BidaItemBase {
        static get observedAttributes() {
            return [...super.observedAttributes, "item-height", "oversize"];
        }

        constructor() {
            super();
            // the live FullCalendar instance — destroyed on disconnect and on
            // every structure-changing re-render so no internal state survives
            this._calendar = null;
            // structure key of the current calendar — the structural config
            // inputs that force a full rebuild when they change; equal keys →
            // the events are swapped in place (view/date/scroll state survives)
        }

        // -------------------------------------------------------------------
        // lifecycle hooks (base class calls these from connected/disconnectedCallback)
        // -------------------------------------------------------------------
        _teardown() {
            // the base disconnectedCallback already cleared every registry timer —
            // destroy the calendar so the instance and its listeners are released
            // and a re-connect rebuilds from the attributes like a fresh legacy draw did
            this._destroyCalendar();
        }

        // The legacy drawCalendar called calendar.render() on container resize
        // (re-layout in place, current view/state preserved) — the base's
        // ResizeObserver drives the same behavior here instead of a full
        // attribute re-render.
        _onResize() {
            this._debounceResize(() => {
                if (this._calendar) {
                    this._calendar.render();
                }
            });
        }

        _destroyCalendar() {
            if (this._calendar) {
                this._calendar.destroy();
                this._calendar = null;
            }
        }

        // -------------------------------------------------------------------
        // render — the attributes (scalars) and payload channels (setData/
        // setConfig) are the single state (the base class coalesces batches
        // into ONE render). The structure key (structural FullCalendar config)
        // decides between two paths: identical key → the events are swapped in
        // place (removeAllEvents + addEvent; the current view/date/scroll state
        // survives); changed key → full rebuild (destroy + wipe + new instance).
        // The FullCalendar config mirrors the legacy drawCalendar 1:1 (toolbar
        // buttons with FA icons, event tooltip, event click links, overflow
        // styling). The HTML-bearing event fields arrive pre-sanitized (engine
        // gate) and are rendered as-is.
        // -------------------------------------------------------------------
        _renderBody() {
            const oversize = this._attrBool("oversize", false),
                contentHeight = this._contentHeight;
            // the events arrive via setData() — shape-guard defensively: a
            // malformed payload must not break the whole dashboard
            const events = this._dataAsArray();
            const cfg = this._mergeConfig(DEFAULTS);
            // workaround for 24:00 instead of 00:00 (legacy drawCalendar)
            let locale = cfg.locale;
            if (!cfg.hours12 && locale === "en") {
                locale = "en-bz";
            }
            // an unknown viewType falls back to the month grid
            let viewType = cfg.viewType;
            if (possibleTypes.indexOf(viewType) < 0) {
                viewType = "dayGridMonth";
            }
            // structure key — the FullCalendar config that determines the
            // layout/behavior (view, time display, event limit, height,
            // oversize, locale labels). Identical key → the events are swapped
            // in place (current view/date/scroll state survives); changed key
            // → full rebuild.
            const structureKey = JSON.stringify({
                viewType: viewType,
                oversize: oversize,
                contentHeight: contentHeight,
                displayTime: cfg.displayTime,
                hours12: cfg.hours12,
                timeGridStartTime: cfg.timeGridStartTime,
                eventLimitPerDay: cfg.eventLimitPerDay,
                eventColor: cfg.eventColor,
                locale: locale,
                todayLabel: cfg.todayLabel,
                nextMonthLabel: cfg.nextMonthLabel,
                prevMonthLabel: cfg.prevMonthLabel
            });
            // data-only update: identical structure → swap the events in place —
            // FullCalendar keeps the current view, date and scroll state (no
            // destroy, no view reset). The addEvent loop runs in ONE synchronous
            // task — the browser paints once, after the last dispatch.
            const structureChanged = this._structureKeyChanged(structureKey);
            if (this._calendar !== null && !structureChanged) {
                utils.logInfo({
                    fct: "_renderBody",
                    msg: "calendar structure unchanged — events swapped in place",
                    uid: this._uid
                });
                this._calendar.removeAllEvents();
                events.forEach((event) => {
                    this._calendar.addEvent(event);
                });
                return;
            }
            // structure changed (or first render) → full rebuild: destroy the
            // previous calendar first (FullCalendar keeps internal state +
            // listeners that must be released with the DOM), then wipe and rebuild
            this._destroyCalendar();
            // wipe the previous render — the CONTENT CONTAINER's children only;
            // the base class owns the container and the frame nodes around it
            this._wipeContent();
            const defaultDateFormat = {
                month: "2-digit",
                year: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                hour12: cfg.hours12,
                locale: locale
            };
            const fullCalendar = FullCalendar;
            // Hardcoded header toolbar config — custom classes for bida styling
            const headerToolbarConf = {
                start: "ownPrev,ownNext",
                center: "title",
                end: "today"
            };
            // Hardcoded button definitions with Font Awesome icons and bida classes
            // — the today label arrives from the engine (host message) via the
            // config attribute; the custom prev/next buttons apply the FA icons
            // (FullCalendar v7 only injects HTML via the {html} key — plain
            // strings are escaped as text, so getIcon$ builds the span and
            // outerHTML gives the HTML string)
            const buttonsConf = {
                today: {
                    className: "t-Button t-Button--small bida-calendar-toolbar-button",
                    text: cfg.todayLabel,
                    display: "text"
                },
                ownPrev: {
                    className: "t-Button t-Button--small bida-calendar-toolbar-button",
                    // icon-only button — the engine-resolved APEX message
                    // (APEX.DATEPICKER.PREVIOUS_MONTH) is the accessible name
                    text: cfg.prevMonthLabel,
                    iconContent: { html: utils.getIcon$("fa-chevron-left").prop("outerHTML") },
                    display: "icon",
                    click: () => {
                        this._calendar.prev();
                    }
                },
                ownNext: {
                    className: "t-Button t-Button--small bida-calendar-toolbar-button",
                    // icon-only button — the engine-resolved APEX message
                    // (APEX.DATEPICKER.NEXT_MONTH) is the accessible name
                    text: cfg.nextMonthLabel,
                    iconContent: { html: utils.getIcon$("fa-chevron-right").prop("outerHTML") },
                    display: "icon",
                    click: () => {
                        this._calendar.next();
                    }
                }
            };
            const calendarCon$ = this.getRootDiv$("bida-calendar");
            const calendarEl = calendarCon$[0],
                calendar = new fullCalendar.Calendar(calendarEl, {
                    headerToolbar: headerToolbarConf,
                    headerToolbarClass: "bida-calendar-toolbar",
                    toolbarTitleClass: "u-text-subheading-xs",
                    buttons: buttonsConf,
                    height: contentHeight,
                    borderless: true,
                    eventClass: "bida-calendar-event",
                    // default color for events without one — events carrying their
                    // own color override it (FullCalendar native option, see DEFAULTS)
                    eventColor: cfg.eventColor,
                    events: events,
                    displayEventTime: cfg.displayTime,
                    initialView: viewType,
                    eventDisplay: "block",
                    // v7: sticky header dates are always enabled (except print) — the v6 stickyHeaderDates option no longer exists
                    eventMouseEnter: (info) => {
                        if (info.event && info.event._def) {
                            const def = info.event._def;
                            if (def.extendedProps && def.extendedProps.link) {
                                $(info.el).css("cursor", "pointer");
                            }
                        }
                        const rows = [];
                        const title$ = $("<b></b>")
                            .addClass("bida-calendar-event-tt-title");
                        // the event title is sanitized in the engine (gate) — render as-is
                        if (utils.isDefinedAndNotNull(info.event.title)) {
                            title$.append(info.event.title);
                            rows.push(title$);
                            rows.push("<br>");
                        }
                        const subTitle$ = $("<div></div>")
                            .addClass("bida-calendar-event-tt-subtitle");
                        // decorative icon — the date text next to it carries the meaning (aria-hidden is set by getIcon$)
                        const subTitleIcon$ = utils.getIcon$("fa-clock-o", "bida-calendar-event-tt-icon");
                        subTitle$.append(subTitleIcon$);
                        const subTitleDateText$ = $("<span></span>")
                            .addClass("bida-calendar-event-tt-date")
                            .append(" ")
                            .append(fullCalendar.formatDate(info.event.start, defaultDateFormat));
                        if (utils.isDefinedAndNotNull(info.event.end)) {
                            subTitleDateText$.append(" - ");
                            subTitleDateText$.append(fullCalendar.formatDate(info.event.end, defaultDateFormat));
                        }
                        subTitle$.append(subTitleDateText$);
                        rows.push(subTitle$);
                        if (utils.isDefinedAndNotNull(info.event.extendedProps ? info.event.extendedProps.details : null)) {
                            // the details HTML is sanitized in the engine (gate) — render as-is
                            const span$ = $("<div></div>")
                                .addClass("bida-calendar-event-tt-content")
                                .append(info.event.extendedProps.details);
                            rows.push(span$);
                        }
                        utils.tooltip.show(this._tooltipHtml("bida-calendar-event-tt", rows));
                        utils.tooltip.setPosition(info.jsEvent);
                    },
                    eventMouseLeave: () => {
                        utils.tooltip.hide();
                    },
                    eventClick: (ev) => {
                        ev.jsEvent.preventDefault();
                        if (ev.event && ev.event._def) {
                            const def = ev.event._def;
                            if (def.extendedProps && def.extendedProps.link) {
                                utils.link(def.extendedProps.link, def.extendedProps.linkTarget);
                            } else {
                                if (def.extendedProps) {
                                    utils.link(def.url, def.extendedProps.linkTarget);
                                } else {
                                    utils.link(def.url);
                                }
                            }
                        }
                        utils.tooltip.hide();
                    },
                    dayMaxEventRows: cfg.eventLimitPerDay,
                    eventContent: (ev) => {
                        // the event title is sanitized in the engine (gate) — render as-is
                        return { html: ev.event.title };
                    },
                    allDaySlot: false,
                    nowIndicator: true,
                    views: {
                        dayGrid: {}
                    },
                    eventTimeFormat: {
                        hour: defaultDateFormat.hour,
                        minute: defaultDateFormat.minute,
                        hour12: defaultDateFormat.hour12
                    },
                    scrollTime: cfg.timeGridStartTime,
                    // v7 renamed slotLabelFormat to slotHeaderFormat
                    slotHeaderFormat: {
                        hour: defaultDateFormat.hour,
                        minute: defaultDateFormat.minute,
                        hour12: defaultDateFormat.hour12
                    }
                });
            calendar.setOption("locale", locale);
            calendar.changeView(viewType);
            calendar.render();
            this._calendar = calendar;
            // fixed height + overflow styling unless the item is oversize or no
            // height is given (same guard as html.js — a null height would make
            // the cell/viewBox math NaN)
            if (oversize !== true && contentHeight !== null) {
                calendarCon$.css("height", contentHeight);
                this._overflowStyling(calendarCon$);
            }
        }

    }

    customElements.define("rw-bida-item-calendar", RwBidaItemCalendar);
})();
