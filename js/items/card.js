// js/items/card.js — <rw-bida-item-card>: the KPI card item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Options arrive as reactive attributes: the dashboard core (js/script.js,
// drawCard adapter) bridges the itemData fields to attributes and runs every
// HTML-bearing field through the engine's escape/sanitize gate
// (escapeOrSanitizeHTML) BEFORE it reaches the element — the element renders
// the given HTML as-is and stays host-agnostic. Anyone can setAttribute at
// runtime (APEX dynamic action, console) and the card re-renders.
//
//   <rw-bida-item-card index="0" item-height="200" icon="fa-gear" value="87%" ...></rw-bida-item-card>
//
// Attribute schema (kebab-case):
//   index, item-height, oversize,
//   icon, icon-text, icon-back-color, icon-color,
//   value, value-small, footer, link, link-target
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-card")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-card requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // themeColor, getIcon$, ... (js/base.js)
    const utils = window.RoWe.bida.utils;

    class RwBidaItemCard extends BidaItemBase {
        static get observedAttributes() {
            return [
                ...super.observedAttributes,
                "index", "item-height", "oversize",
                "icon", "icon-text", "icon-back-color", "icon-color",
                "value", "value-small", "footer",
                "link", "link-target"
            ];
        }

        // -------------------------------------------------------------------
        // render — the attributes are the single state: every render rebuilds the
        // inner DOM from scratch (the base class coalesces attribute batches into
        // ONE render), so removed fields can never leave stale nodes behind. The
        // internal markup mirrors the legacy drawCard structure 1:1 so the
        // existing css/items/cards.css keeps working unchanged.
        // -------------------------------------------------------------------
        _renderBody() {
            const index = this._attrNum("index", 0),
                contentHeight = this._contentHeight,
                oversize = this._attrBool("oversize", false),
                icon = this._attrStr("icon"),
                iconText = this._attrStr("icon-text"),
                value = this._attrStr("value"),
                valueSmall = this._attrStr("value-small"),
                footer = this._attrStr("footer"),
                link = this._attrStr("link"),
                linkTarget = this._attrStr("link-target");
            let cardTitle$;

            // wipe the previous render — a full rebuild keeps the element in sync
            // with its attributes without any diffing logic; the CONTENT CONTAINER's
            // children only — the base class owns the container and the frame nodes
            // around it
            this._wipeContent();
            // define card
            const card$ = this.getRootDiv$("bida-item-card");
            const cardBody$ = $("<div></div>")
                .addClass("card-content");
            // add icon to card header — a font-awesome class or an image url
            // (getIcon$ handles both cases)
            if (utils.isDefinedAndNotNull(icon) || utils.isDefinedAndNotNull(iconText)) {
                const iconDiv$ = $("<div></div>")
                    .addClass("card-content-icon-div");
                const isFa = this._isFaIcon(icon);
                // the fa branch falls back to the theme color, the image branch uses the attr as-is
                const iconBackColor = isFa
                    ? (utils.isDefinedAndNotNull(this._attrStr("icon-back-color")) ? this._attrStr("icon-back-color") : utils.themeColor(index))
                    : this._attrStr("icon-back-color");
                const icon$ = this.getBidaIcon$({
                    icon: icon,
                    text: iconText,
                    textClass: "card-content-icon-text",
                    backColor: iconBackColor,
                    iconClass: "card-content-icon",
                    color: this._attrStr("icon-color") || "white"
                });
                iconDiv$.append(icon$);
                cardBody$.append(iconDiv$);
            }
            // add value to body
            const cardTitleDiv$ = $("<div></div>")
                .addClass("card-title-div");
            if (utils.isDefinedAndNotNull(icon)) {
                // reserve the icon circle's width so the value stays next to it
                cardTitleDiv$.css("width", "calc(100% - 55px)");
            }
            if (utils.isDefinedAndNotNull(value)) {
                // sanitized in the adapter — render as-is
                cardTitle$ = $("<p></p>")
                    .addClass("card-title")
                    .addClass("truncate-text")
                    .html(value);
                cardTitleDiv$.append(cardTitle$);
            }
            if (utils.isDefinedAndNotNull(valueSmall)) {
                if (utils.isDefinedAndNotNull(value)) {
                    // keep the big value on one line when the small subtitle sits below it
                    cardTitle$.css("line-height", "30px");
                }
                // sanitized in the adapter — render as-is
                const cardSubTitle$ = $("<p></p>")
                    .addClass("card-sub-title")
                    .html(valueSmall);
                cardTitleDiv$.append(cardSubTitle$);
            }
            cardBody$.append(cardTitleDiv$);
            // append body to card
            card$.append(cardBody$);
            // add footer if set
            if (utils.isDefinedAndNotNull(footer)) {
                const cardFooter$ = $("<div></div>")
                    .addClass("bida-card-footer");
                // sanitized in the adapter — render as-is
                const cardFooterStats$ = $("<div></div>")
                    .addClass("bida-card-footer-stats")
                    .html(footer);
                cardFooter$.append(cardFooterStats$);
                // add footer to card
                card$.append(cardFooter$);
            }
            // add link to item if set — the whole card becomes the click target
            // (shared utils anchor builder: safe href + rel noopener)
            let contentWrapper$ = card$;
            const linkAnchor$ = utils.linkAnchor$(link, linkTarget);
            if (linkAnchor$) {
                linkAnchor$.append(card$);
                contentWrapper$ = linkAnchor$;
            }
            $(this._contentContainer).append(contentWrapper$);
            // fixed height + overflow styling unless the item is oversize
            if (oversize !== true && contentHeight !== null) {
                contentWrapper$.css("height", contentHeight);
                this._overflowStyling(contentWrapper$);
            }
        }

    }

    customElements.define("rw-bida-item-card", RwBidaItemCard);
})();