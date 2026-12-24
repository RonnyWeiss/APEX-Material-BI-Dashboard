// js/items/list.js — <rw-bida-item-list>: the list item as a custom element.
//
// Light DOM custom element; cross-cutting concerns (resize, attribute
// coalescing, debug/error hooks, shared utils) are inherited from
// window.RoWe.bida.base (js/base.js) — load base.js first.
//
// Complex options arrive via the inherited payload channels: the dashboard core
// (js/script.js, drawList adapter) bridges the itemData array via setData() —
// every HTML-bearing row field (title, text, iconText, group) is sanitized
// through the engine's escape/sanitize gate (escapeOrSanitizeHTML) BEFORE it
// reaches the element, so the element renders the given HTML as-is and stays
// host-agnostic.
//
//   <rw-bida-item-list item-height="300"></rw-bida-item-list>
//   // el.setData([{title:"...", group:"A"}]);
//
// Option transport (see .agents/rules/complex-attributes.md):
//   setData(rows) — array of row objects
//   attributes (kebab-case, scalars only): item-height, oversize
//   The item frame attributes (item-title, item-subtext-1/2, item-options-link*)
//   are inherited from the base class — see js/base.js

(function () {
    "use strict";
    if (typeof customElements === "undefined" || customElements.get("rw-bida-item-list")) {
        return; // no custom element support, or already defined (double load)
    }
    const BidaItemBase = window.RoWe && window.RoWe.bida && window.RoWe.bida.base;
    if (!BidaItemBase) {
        throw new Error("rw-bida-item-list requires js/base.js (window.RoWe.bida.base) to be loaded first");
    }
    // the shared foundation utils — one organized place for isDefinedAndNotNull,
    // themeColor, groupObjectArray, getIcon$, ... (js/base.js)
    const utils = window.RoWe.bida.utils;

    class RwBidaItemList extends BidaItemBase {
        static get observedAttributes() {
            return [...super.observedAttributes, "item-height", "oversize"];
        }

        // -------------------------------------------------------------------
        // render — the attributes (scalars) and the payload channel (setData)
        // are the single state: every render rebuilds the inner DOM from scratch
        // (the base class coalesces batches into ONE render), so removed rows can
        // never leave stale nodes behind. The internal markup mirrors the legacy
        // drawList structure 1:1 so the existing css/items/list.css keeps working
        // unchanged.
        // -------------------------------------------------------------------
        _renderBody() {
            const oversize = this._attrBool("oversize", false),
                contentHeight = this._contentHeight;
            const items = this._dataAsArray();
            // wipe the previous render — a full rebuild keeps the element in sync
            // with its attributes without any diffing logic; the CONTENT CONTAINER's
            // children only — the base class owns the container and the frame nodes
            // around it
            this._wipeContent();
            const ul$ = $("<ul></ul>")
                .addClass("bida-item-list");
            // build one group section — rows keep the legacy class structure
            const drawGroupItems = (pAddTo, pGroupData) => {
                $.each(pGroupData, (i, listItem) => {
                    const li$ = $("<li></li>")
                        .addClass("bida-item-list-item");
                    const listItemBody$ = $("<div></div>")
                        .addClass("list-item-content");
                    // add bottom border to all but the last
                    if (i < pGroupData.length - 1) {
                        listItemBody$.css("border-bottom", "1px solid #eeeeee");
                    }
                    // add icon to listItem header
                    if (utils.isDefinedAndNotNull(listItem.icon) || utils.isDefinedAndNotNull(listItem.iconText)) {
                        const iconDiv$ = $("<div></div>")
                            .addClass("list-item-content-icon-div");
                        const isFa = this._isFaIcon(listItem.icon);
                        // the fa branch falls back to the theme color, the image branch uses the attr as-is
                        const iconBackColor = isFa
                            ? (utils.isDefinedAndNotNull(listItem.iconBackColor) ? listItem.iconBackColor : utils.themeColor(i))
                            : listItem.iconBackColor;
                        const icon$ = this.getBidaIcon$({
                            icon: listItem.icon,
                            text: listItem.iconText,
                            textClass: "list-item-content-icon-text",
                            backColor: iconBackColor,
                            iconClass: "list-item-content-icon",
                            color: listItem.iconColor || "white"
                        });
                        iconDiv$.append(icon$);
                        listItemBody$.append(iconDiv$);
                    }
                    // add text to list item
                    const listItemBodyText$ = $("<div></div>")
                        .addClass("list-item-content-text");
                    if (utils.isDefinedAndNotNull(listItem.icon)) {
                        // reserve the icon circle's width so the text stays next to it
                        listItemBodyText$.css("width", "calc(100% - 55px)");
                    }
                    // add title to body
                    if (utils.isDefinedAndNotNull(listItem.title)) {
                        // sanitized in the adapter — render as-is
                        const listTitle$ = $("<span></span>")
                            .addClass("list-item-title")
                            .addClass("truncate-text")
                            .html(listItem.title);
                        listItemBodyText$.append(listTitle$);
                    }
                    // add text to body
                    if (utils.isDefinedAndNotNull(listItem.text)) {
                        // sanitized in the adapter — render as-is
                        const listText$ = $("<span></span>")
                            .addClass("list-item-text")
                            .html(listItem.text);
                        listItemBodyText$.append(listText$);
                    }
                    listItemBody$.append(listItemBodyText$);
                    // make list item linkable if link is available (shared utils
                    // anchor builder: safe href + rel noopener noreferrer)
                    const linkAnchor$ = utils.linkAnchor$(listItem.link, listItem.linkTarget);
                    if (linkAnchor$) {
                        linkAnchor$.append(listItemBody$);
                        li$.append(linkAnchor$);
                    } else {
                        li$.append(listItemBody$);
                    }
                    pAddTo.append(li$);
                });
            };
            // ungrouped rows first, then the grouped sections
            const noGroupsArr = [];
            $.each(items, (i, listItem) => {
                if (!utils.isDefinedAndNotNull(listItem.group)) {
                    noGroupsArr.push(listItem);
                }
            });
            const groupsArr = utils.groupObjectArray(items, "group");
            drawGroupItems(ul$, noGroupsArr);
            $.each(groupsArr, (groupName, groupData) => {
                const groupLi$ = $("<li></li>")
                    .addClass("bida-item-list-item-group")
                    // expose the group name to screen readers as a named group
                    .attr("role", "group")
                    .attr("aria-label", groupName);
                let groupBackColor = "rgb(from var(--ut-palette-primary) r g b / 0.2)";
                if (groupData[0].groupBackColor) {
                    groupBackColor = groupData[0].groupBackColor;
                }
                let groupColor = "inherit";
                if (groupData[0].groupColor) {
                    groupColor = groupData[0].groupColor;
                }
                const groupBody$ = $("<div></div>")
                    .addClass("list-group-content")
                    .css("border-left", "3px solid " + groupBackColor);
                const groupSpan$ = $("<span></span>")
                    .addClass("list-group-content-title");
                // sanitized in the adapter — render as-is
                groupSpan$
                    .css("background-color", groupBackColor)
                    .css("color", groupColor)
                    .html(groupName);
                groupBody$.append(groupSpan$);
                groupLi$.append(groupBody$);
                const groupBodySubUl$ = $("<ul></ul>")
                    .addClass("bida-item-list-grouped");

                drawGroupItems(groupBodySubUl$, groupData);
                groupBody$.append(groupBodySubUl$);
                ul$.append(groupLi$);
            });
            $(this._contentContainer).append(ul$);
            // fixed height + overflow styling unless the item is oversize
            if (oversize !== true && contentHeight !== null) {
                ul$.css("height", contentHeight);
                this._overflowStyling(ul$);
            }
        }

    }

    customElements.define("rw-bida-item-list", RwBidaItemList);
})();