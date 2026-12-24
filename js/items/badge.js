// js/items/badge.js — <rw-bida-item-badge>: the KPI badge item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Options arrive as reactive attributes: the dashboard core (js/script.js,
// drawBadges adapter) bridges the itemData fields to attributes and runs every
// HTML-bearing field through the engine's escape/sanitize gate
// (escapeOrSanitizeHTML) BEFORE it reaches the element — the element renders
// the given HTML as-is and stays host-agnostic. Anyone can setAttribute at
// runtime (APEX dynamic action, console) and the badge re-renders.
//
//   <rw-bida-item-badge index="0" item-height="300" title="Target" value="87%" icon="fa-cloud"></rw-bida-item-badge>
//
// Attribute schema (kebab-case):
//   index, item-height,
//   title, title-color, value, value-color,
//   icon, icon-color, icon-text,
//   link, link-target
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-badge")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-badge requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // themeColor, getIcon$, link, ... (js/base.js)
    const utils = window.RoWe.bida.utils;

    class RwBidaItemBadge extends BidaItemBase {
        static get observedAttributes() {
            return [
                ...super.observedAttributes,
                "index", "item-height",
                "title", "title-color", "value", "value-color",
                "icon", "icon-color", "icon-text",
                "link", "link-target"
            ];
        }

        // -------------------------------------------------------------------
        // render — the attributes are the single state: every render rebuilds the
        // inner DOM from scratch (the base class coalesces attribute batches into
        // ONE render), so removed fields can never leave stale nodes behind. The
        // internal markup mirrors the legacy drawBadges structure 1:1 so the
        // existing css/items/badges.css keeps working unchanged.
        // -------------------------------------------------------------------
        _renderBody() {
            const index = this._attrNum("index", 0),
                contentHeight = this._contentHeight,
                title = this._attrStr("title"),
                value = this._attrStr("value"),
                icon = this._attrStr("icon"),
                iconText = this._attrStr("icon-text"),
                link = this._attrStr("link"),
                linkTarget = this._attrStr("link-target");
            let cnt = 0,
                lnHeightFactor = 0.98,
                factorValue = 0.28,
                isImage = false,
                factorTitle = 0.15,
                factorTitleValueDiff = factorValue - factorTitle,
                factorIcon = 0.28,
                spanTitle$ = null,
                spanIcon$ = null,
                spanValue$ = null;

            // wipe the previous render — a full rebuild keeps the element in sync
            // with its attributes without any diffing logic; the CONTENT CONTAINER's
            // children only — the base class owns the container and the frame nodes
            // around it
            this._wipeContent();
            // the theme color fallback for the text colors — cycles through the
            // APEX UT palette (--u-color-1..10) by item index
            const stdFontColor = utils.themeColor(index);
            const badgeDiv$ = this.getRootDiv$("bida-item-badge");
            // count the present content parts — the font-size factors below spread
            // the available height over exactly these
            if (utils.isDefinedAndNotNull(title)) {
                cnt += 1;
            }
            if (utils.isDefinedAndNotNull(icon)) {
                cnt += 1;
            }
            if (utils.isDefinedAndNotNull(value)) {
                cnt += 1;
            }
            if (cnt > 0) {
                lnHeightFactor = lnHeightFactor / cnt;
                factorTitleValueDiff = factorTitleValueDiff / cnt;
            }
            // create title
            if (utils.isDefinedAndNotNull(title)) {
                const divTitle$ = $("<div></div>")
                    .addClass("bida-item-badge-text");
                spanTitle$ = $("<span></span>")
                    .css("color", this._attrStr("title-color") || stdFontColor);
                // sanitized in the adapter (escapeOrSanitizeHTML gate) — render as-is
                spanTitle$.html(title);
                divTitle$.append(spanTitle$);
                badgeDiv$.append(divTitle$);
            } else {
                // no title line — redistribute the vertical space to icon + value
                factorIcon += factorTitle / 2;
                factorValue += factorTitle / 3;
            }
            // create icon
            if (utils.isDefinedAndNotNull(icon)) {
                const divIcon$ = $("<div></div>")
                    .addClass("bida-item-badge-icon");
                const isFa = this._isFaIcon(icon);
                // check if it should be an icon or a background image — getIcon$ handles both cases
                spanIcon$ = this.getBidaIcon$({
                    icon: icon,
                    text: iconText,
                    textInIcon: true,
                    color: isFa ? (this._attrStr("icon-color") || stdFontColor) : undefined,
                    imageClass: "bida-item-badge-icon-image"
                });
                isImage = !isFa;
                divIcon$.append(spanIcon$);
                badgeDiv$.append(divIcon$);
            } else {
                // no icon — redistribute the vertical space to title + value
                factorTitle += factorIcon / 3;
                factorValue += factorIcon / 3;
            }
            // create text value
            if (utils.isDefinedAndNotNull(value)) {
                const divValue$ = $("<div></div>")
                    .addClass("bida-item-badge-text-value");
                spanValue$ = $("<span></span>")
                    .css("color", this._attrStr("value-color") || stdFontColor);
                // sanitized in the adapter — render as-is
                spanValue$.html(value);
                divValue$.append(spanValue$);
                badgeDiv$.append(divValue$);
            } else {
                // no value — redistribute the vertical space to title + icon
                factorTitle += factorValue / 3;
                factorIcon += factorValue / 2;
            }
            // make badge linkable if link is available
            if (utils.isDefinedAndNotNull(link)) {
                badgeDiv$.css("cursor", "pointer");
                // the whole badge is a mouse-only click target — expose it as a keyboard
                // reachable link (role, tabindex, Enter/Space) with an accessible name
                // built from the visible title/value text
                badgeDiv$.attr("role", "link");
                badgeDiv$.attr("tabindex", 0);
                const badgeLabelParts = [];
                if (spanTitle$) {
                    badgeLabelParts.push(spanTitle$.text());
                }
                if (spanValue$) {
                    badgeLabelParts.push(spanValue$.text());
                }
                badgeDiv$.attr("aria-label", (badgeLabelParts.join(" — ") || "Open") + utils.getApexMessage("BIDA.LINK_SUFFIX"));
                badgeDiv$.on("click", () => {
                    utils.link(link, linkTarget);
                });
                this._bindActivationKey(badgeDiv$, () => utils.link(link, linkTarget));
            }
            // font sizes follow the box geometry — recomputed per render; the base
            // class resize observer re-renders when the item box changes size
            // (the legacy engine did the same via the container resize event)
            if (contentHeight !== null) {
                // pin the box like every other element pins its content node:
                // without a height the root div stays content-sized, the element
                // box ends above the col corner and the bottom-anchored options
                // link floats there instead of sitting in the col corner
                badgeDiv$.css("height", contentHeight);
                const size = Math.min(contentHeight, badgeDiv$.width());
                if (spanTitle$) {
                    spanTitle$.css("font-size", size * factorTitle + "px");
                    spanTitle$.css("line-height", contentHeight * (lnHeightFactor - factorTitleValueDiff) + "px");
                }
                if (spanIcon$) {
                    spanIcon$.css("font-size", size * factorIcon + "px");
                    spanIcon$.css("line-height", contentHeight * lnHeightFactor + "px");
                    if (isImage) {
                        spanIcon$.css("height", contentHeight * lnHeightFactor + "px");
                        spanIcon$.css("width", contentHeight * lnHeightFactor + "px");
                    }
                }
                if (spanValue$) {
                    spanValue$.css("font-size", size * factorValue + "px");
                    spanValue$.css("line-height", contentHeight * lnHeightFactor + "px");
                }
            }
        }
    }

    customElements.define("rw-bida-item-badge", RwBidaItemBadge);
})();