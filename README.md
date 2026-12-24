  # APEX-Material-BI-Dashboard

![Screenshot](https://raw.githubusercontent.com/RonnyWeiss/APEX-Material-BI-Dashboard/main/screenshot.gif)

This plug-in allows to integrate a freely configurable user defined dashboards into Oracle APEX.

It offers many display options, e.g. charts, lists, KPI cards, world map, tables, HTML, analog clock, calendar and much more. Each dashboard item can also be customized and that too at runtime!

The main advantage of the dashboard is that end-users of your APEX app can configure one or more dashboards at runtime without having to touch the display by a developer! This was not possible in APEX so far! Of course, the dashboard can also be used as a fixed region.

The plug-in requires an APEX 21.2 or newer and an Oracle 12c or newer. The Sample App requires an APEX 21.2 or newer. However, you can quickly install it in a free workspace on apex.oracle.com and then get started right away with the help of the Sample App!

The item dialog in the Sample App is just a very simplified example, of course in your application the respective data source (table, view, function...) and many setting options for the respective dashboard item can be offered there.

You can find a tutorial at https://www.youtube.com/watch?v=amzzRHLT5KY&list=PL9daxiSwWyTbIm8fTa0ypeC6dFfMgXALq

For working Demo just click on:

https://oracleapex.com/ords/f?p=103428

## Compatibility and upgrade notes (2026 version)

With this 2026 version everything is fully compatible: a customer just needs to import the plug-in (or import the updated version over an existing installation) and everything works — there is no per-page, per-region or per-item migration step. Existing settings keep working unchanged: every region attribute and every `configJSON` section from older versions is still read, an explicit `null` still means "use the next layer", and the engine feature-detects the APEX version (modern region API on 21.2+, legacy `apexrefresh` trigger below that), so the same import serves old and new APEX.

**Recommended: remove hardcoded chart padding and let the engine calculate it.** Charts now compute their padding from the real label geometry — widest y label on the left (types without a left y axis — bullet, heatmap, sankey — get the standard margin there instead), y2 labels on the right only when a y2 axis is shown, rotated/multiline x-label extent at the bottom — instead of fixed numbers, so the plot area uses exactly the space that is free and adapts when the labels change (locale, longer values, resize). Hardcoded padding keeps working (a number always wins for its side), but we recommend removing all of them: set the four padding sides to `null` — or simply omit them — in `Charts configJSON` (region path `d3JSchart.padding.bottom/left/right/top`) or per item in `itemConfig` (`paddingBottom`, `paddingLeft`, `paddingRight`, `paddingTop`). The calculation then fills every side automatically; see the "Chart — padding" table below for the per-side contract.

Hint — the auto-padding parameter: `autoPaddingMargin` (region `d3JSchart.autoPaddingMargin`, per item `autoPaddingMargin`, default `10`) adds a configurable breathing room to every automatically computed side; tune it up if the computed padding feels too tight for your theme. A numeric side still overrides the calculation for that one side, so you can keep auto padding everywhere except where you deliberately want a fixed value.

Hint — canvas rendering for dense charts: axis charts are drawn on canvas by default (`renderCanvas`, on by default) — canvas mode is massively faster than SVG when an item carries a lot of values, because the DOM stays small no matter how many points arrive; large time series simply no longer slow the page down. The arc-family types (pie, donut, gauge, polar, radar) and treemap render as SVG regardless of this setting, so nothing visual is lost there; set `renderCanvas` to `0`/`false` for an individual dense axis chart only when you need SVG-only styling on it (e.g. CSS text halo rules, which cannot reach canvas text). See the `renderCanvas` row in "Chart — root" above.

## License

SPDX-License-Identifier: MIT License with Open-Weights AI Clause
Copyright (c) 2026 Ronny Weiss

See [LICENSE](LICENSE) for details.

---

---


---

## Development Process

**AI Disclosure**: Parts of this repository were developed with the assistance of locally hosted, open-weights AI models. All code has been reviewed and tested by the maintainer.

The process follows a **"Senior Vibe Engineer"** workflow:
- Code generation is step-by-step and context-aware.
- Every line of code is manually reviewed by the author before every commit.
- No "raw" LLM dumps — strict adherence to best practices and project security standards.
- Manual and automated testing

## Refreshing the dashboard programmatically (APEX region API)

The dashboard registers itself as an APEX region under the static ID you pass as the refresh region (`pRegionIDRefresh` — the static ID of the APEX region element). On APEX 21.2 or newer (where `apex.region.create` is available) you can control it from JavaScript or dynamic actions:

- `apex.region("<static ID>").refresh()` — re-fetches the region data and re-renders all items. This is the modern replacement for the legacy `$("#<static ID>").trigger("apexrefresh")`.
- `apex.region("<static ID>").refreshItem("<item ID>")` — re-fetches a single async item. The item ID is the value your application's AJAX payload assigns to the item (the engine stamps every item column with `item-id`). For sync items this is a no-op by design — their data is part of the region payload, nothing to re-fetch.
- `apex.region("<static ID>").focus()` — moves keyboard focus to the first focusable item; if there is none, scrolls the region into view.
- `apex.region("<static ID>").enableSort()` / `apex.region("<static ID>").disableSort()` — enable/disable drag-and-drop item sorting at runtime.
- `apex.region("<static ID>").type` — the plug-in name, for introspection.

No configuration is needed: the engine feature-detects `apex.region.create`, so on APEX 21.2+ the region API is used, while on APEX 21.1 and older the legacy `apexrefresh` trigger keeps working — `$("#<static ID>").trigger("apexrefresh")` performs the same full refresh. Both paths lead to the same refresh code and the DA framework takes either the registered refresh or the legacy event, never both — so there is no double refresh.

## Configuration Reference

Every look and behavior of the dashboard is controlled by settings. A setting can be given in three places, and the first place that provides a value wins:

1. **Per-item settings (`itemConfig`)** — a settings object attached to one single dashboard item by your application (for example written by an item dialog). This is the most specific place and overrides everything below.
2. **Region settings** — the region attributes of the dashboard (see "Using the plug-in in APEX" below). Applies to all items of the dashboard.
3. **Built-in defaults** — the values the dashboard ships with. If nothing else provides a value, this is what you get.

The two setting layers spell related options differently on purpose: region settings group them into named sections (a chart's gauge options live under `gauge.min`, `gauge.max`, …), while per-item settings use flat names (`gaugeMin`, `gaugeMax`, …). Every table below lists one row per parameter and shows both spellings. Boolean settings accept `1`/`0` and `true`/`false` alike; color settings accept any CSS color (`#ff0000`, `transparent`, a theme variable, …). An explicit `null` counts as "not provided" in every layer — nulling a setting restores the default/theme value for it.

### Using the plug-in in APEX

1. **Install** the plug-in (apex.world workspace, or run the install script from the repository).
2. **Create a page and add the region** (region type `APEX.BI.DASHBOARD.D3`, internal name "APEX Material BI Dashboard").
3. **Decide how items get their data** — the `Data Loading` attribute: all dashboard data on page start, each item loading its own data asynchronously via a PL/SQL function, or the hybrid mode where fast items arrive with the region SQL source and only the slow ones load asynchronously.
4. **Set the region attributes** — the JSON attributes below hold the settings; the five per-type ConfigJSON attributes hold exactly the named sections further down (do not nest them inside `configJSON` — the dedicated attribute replaces that section).
5. **Let your users configure at runtime** (optional, like the Sample App): save user-defined items in a table, offer an item dialog, and enable drag-and-drop (`isSortable`) — the new order can be persisted from the `sortorder` event.

| Region attribute | What it holds |
|------------------|---------------|
| `configJSON` (required) | the dashboard-wide settings — the root of the tables below |
| `Charts configJSON` | the chart settings — the `d3JSchart` section below |
| `Clock ConfigJSON` | the clock settings — the `clockOptions` section below |
| `Map ConfigJSON` | the map settings — the `mapOptions` section below |
| `Calendar ConfigJSON` | the calendar settings — the `calendarOptions` section below |
| `Table ConfigJSON` | the table settings — the `table` section below |
| `Sanitizer configJSON` | the DOMPurify options used when the `sanitizer` keyword is selected in **Advanced Features** (empty = engine defaults) |
| `Advanced Features` | opt-in feature keywords: **Sanitizer** (`sanitizer`) activates DOMPurify sanitization of every HTML-bearing field; **Download Unleash RTE Images in HTML Items** (`inlineimagesdownload`) activates resolving Unleash-RTE images in HTML items; **Short Notes** (`note`) activates the note editor (without it, note items show the error message) |
| `Data Loading` | load all items on start, per-item async via PL/SQL function, or hybrid |
| `PL/SQL Block for async Loading of Data` | the server-side function that returns the data of async items |
| `PL/SQL Block for Saving Short Notes` | the server-side handler behind the note item's save button |
| `PL/SQL Block for download Unleash RTE Images in HTML Items` | server-side block resolving Unleash RTE images referenced by HTML items |
| `Items2Submit (Only non SSP)` | page items your application submits when loading inline images (non-SSP pages only, APEX restriction) |
| `When Error occured` | message shown when an item errors (check the browser console for details) |

A minimal region `configJSON` (root settings only):

```json
{
  "height": 385,
  "isSortable": 1,
  "refresh": 30,
  "title": { "color": "#ffffff", "backColor": "transparent" },
  "optionsLink": { "icon": "fa-cog" }
}
```

And the item list your AJAX callback returns — one entry per dashboard item:

```json
{
  "items": [
    {
      "itemID": "area-chart1",
      "itemType": "chart",
      "title": "Area-spline chart",
      "colSpan": 6,
      "height": 385,
      "itemConfig": { "type": "area-spline", "legendShow": 1 },
      "itemData": [
        { "seriesID": "s1", "label": "Series 1", "x": [1, 2, 3], "y": [10, 40, 25] }
      ]
    }
  ]
}
```

### Dashboard-wide settings — root of `configJSON`

Every root setting below also exists as a flat per-item key of the same name (for example `title.color` ↔ `titleColor`, `optionsLink.icon` ↔ `optionsLinkIcon`) — the per-item key overrides the region setting for one item.

| Setting | Type | Possible values / example | What it does |
|---------|------|---------------------------|--------------|
| `title.color` | text | `"#ff0000"`, `"inherit"` | Text color of every item title |
| `title.backColor` | text | `"transparent"` | Background color behind every item title |
| `title.icon` | text | `"fa-calendar"` | Icon shown before every item title (decorative) |
| `title.iconColor` | text | `"#ffcb3d"` | Color of the title icon (decorative) |
| `optionsLink.color` | text | `"#ff0000"` | Text color of the bottom corner link of every item |
| `optionsLink.backColor` | text | `"transparent"` | Background of that link |
| `optionsLink.icon` | text | `"fa-cog"` | Icon of that link |
| `optionsLinkTop.color` | text | `"#ff0000"` | Text color of the top corner link of every item |
| `optionsLinkTop.backColor` | text | `"transparent"` | Background of that link |
| `optionsLinkTop.icon` | text | `"fa-cog"` | Icon of that link |
| `height` | number | `385` | Default item height in pixels |
| `colSpan` | number | `3` | Default item width: how many grid columns an item spans (1–12) |
| `sizeCorrection` | number | `0` | Pixels subtracted from every item height |
| `backColor` | text | `"transparent"` | Default background color of an item card |
| `color` | text | `"inherit"` | Default text color of an item card |
| `boxShadow` | boolean | `0` | Drop shadow on the item card |
| `itemClasses` | text | `"my-class"` | A CSS class added to every item card, so you can style items from your application |
| `isSortable` | boolean | `0` | Allow drag-and-drop reordering of the items — arrow keys reorder the focused item while sorting is enabled (RTL-aware), the order persists from the `sortorder` event |
| `footprint` | boolean | `1` | Show the plug-in credit line under the dashboard |
| `refresh` | number | `30` | Refresh the whole dashboard every N seconds; `0` switches auto-refresh off |
| `items2Submit` | text | `"chart1,clock1"` | Comma-separated item IDs your application reads back for its own save logic |
| `items2SubmitImg` | text | `"html1"` | Same, for items with inline images |
| `errorMessage` | text | `"Error occured"` | Message shown when an item fails |
| `noDataMessage` | text | `"No data found"` | Message shown when an item delivers no rows |

### Settings that travel with each item

These keys travel with each item your application sends; the title/frame ones behave the same for all item types:

| Setting | Type | Possible values / example | What it does |
|---------|------|---------------------------|--------------|
| `itemID` | text | `"area-chart1"` | Stable name of the item; your application can use it to refresh one single item |
| `itemType` | text | `"chart"` | What the item shows: `chart`, `clock`, `map`, `calendar`, `calendarheatmap`, `table`, `list`, `badge`, `card`, `html`, `note` |
| `title` | text | `"Event Calendar"` | The item title |
| `titleColor` | text | `"#ff0000"` | Title text color |
| `titleBackColor` | text | `"transparent"` | Background behind the title |
| `titleIcon` | text | `"fa-calendar"` | Title icon (decorative) |
| `titleIconColor` | text | `"#ffcb3d"` | Color of the title icon (decorative) |
| `subText1` | text | `"last refresh: #date#"` | First optional line under the title |
| `subText2` | text | `"UTC-02:00"` | Second optional line under the title |
| `backColor`, `color`, `boxShadow`, `itemClasses` | mixed | see dashboard-wide settings | This item's card background, text color, shadow and extra CSS class |
| `colSpan` | number | `3` | This item's width: grid columns it spans (1–12) |
| `height` | number | `385` | This item's height in pixels |
| `sizeCorrection` | number | `0` | Pixels subtracted from this item's height |
| `isMarked` | boolean | `1` | Highlight this item card |
| `oversize` | boolean | `0` | Marks the item as oversized; the item adjusts its content box |
| `isAsync` | boolean | `1` | Fetch this item's data separately via your AJAX callback |
| `refresh` | number | `30` | Auto-refresh just this item every N seconds |
| `optionsLink` | text | `"#"` | This item's bottom corner link target |
| `optionsLinkColor` | text | `"#ff0000"` | Its text color |
| `optionsLinkBackColor` | text | `"transparent"` | Its background |
| `optionsLinkIcon` | text | `"fa-cog"` | Its icon |
| `optionsLinkTop` | text | `"#"` | This item's top corner link target |
| `optionsLinkTopColor` | text | `"#ff0000"` | Its text color |
| `optionsLinkTopBackColor` | text | `"transparent"` | Its background |
| `optionsLinkTopIcon` | text | `"fa-cog"` | Its icon |
| `noSanitize` | boolean | `0` | Take this item's HTML as-is instead of escaping it — only for content you control |
| `itemConfig` | object | see the per-type tables below | This item's settings |
| `itemData` | array / object | see the data table below | This item's data |

### Chart settings

The chart type is per-item only (`type`); everything else exists in both spellings. Region path = the `d3JSchart` section (the `Charts configJSON` attribute), per-item name = the flat key in `itemConfig`.

#### Chart — root

| Setting (region `d3JSchart`) | Per-item name | Type | Possible values / example | What it does |
|------------------------------|---------------|------|---------------------------|--------------|
| — | `type` | text | `area-spline`, `area-line`, `area-step`, `area-spline-range`, `area-line-range`, `area-step-range`, `line`, `spline`, `step`, `bar`, `scatter`, `pie`, `donut`, `gauge`, `polar`, `radar`, `treemap`, `funnel`, `bubble`, `candlestick`, `boxplot`, `bullet`, `heatmap`, `sankey` | The kind of chart that is drawn |
| `chartTitle` | `chartTitle` | text | `null` | Title drawn inside the chart |
| `background` | `background` | text | `null` | Background of the plot area |
| `transitionDuration` | `transitionDuration` | number | `2000` | Animation length in milliseconds when new data arrives |
| `renderCanvas` | `renderCanvas` | boolean | `1` | Draw axis charts on canvas (massively faster for a lot of values); pie, donut, gauge, polar, radar and treemap always use SVG |
| `rotateAxis` | `rotateAxis` | boolean | `0` | Swap the x and y axes |
| `showDataPoints` | `showDataPoints` | boolean | `1` | Show a dot for every point on line-type charts |
| `showAbsoluteValues` | `showAbsoluteValues` | boolean | `0` | Show absolute values on pie, donut and gauge charts |
| `threshold` | `threshold` | number | `0.1` | Hide the labels of pie, donut and gauge segments smaller than this share |
| `axisLabelPosition` | `axisLabelPosition` | text | `inner1`, `inner2`, `inner3`, `outer1`, `outer2`, `outer3` | Where the axis titles sit: inner = close to the plot, outer = outside it |
| `autoPaddingMargin` | `autoPaddingMargin` | number | `10` | Extra breathing room added to the automatically computed padding |

#### Chart — padding

Leave a side `null` and the dashboard computes it from the labels; a number fixes that side. (Why we recommend removing hardcoded padding altogether: see "Compatibility and upgrade notes (2026 version)" above.)

| Setting (region `d3JSchart.padding`) | Per-item name | Type | Possible values / example | What it does |
|--------------------------------------|---------------|------|---------------------------|--------------|
| `padding.bottom` | `paddingBottom` | number | `40`, `null` | Padding below the plot (room for x labels) |
| `padding.left` | `paddingLeft` | number | `40`, `null` | Padding left of the plot |
| `padding.right` | `paddingRight` | number | `40`, `null` | Padding right of the plot |
| `padding.top` | `paddingTop` | number | `40`, `null` | Padding above the plot |

Note on the auto bottom: for `bullet`, `heatmap` and `sankey` (and charts with a hidden x axis) the computed bottom is the standard inset instead of the rotated-x-label extent — billboard draws these types' x information horizontally (bullet's numeric scale rows), inside the plot area (heatmap's category labels) or not at all (sankey), so a rotated-label band would stay empty inside the chart box.

#### Chart — gauge

| Setting (region `d3JSchart.gauge`) | Per-item name | Type | Possible values / example | What it does |
|------------------------------------|---------------|------|---------------------------|--------------|
| `gauge.min` | `gaugeMin` | number | `0` | Lowest value of the gauge |
| `gauge.max` | `gaugeMax` | number | `100` | Highest value of the gauge |
| `gauge.type` | `gaugeType` | text | `single`, `multi` | One arc or several concentric arcs |
| `gauge.width` | `gaugeWidth` | number | `null` | Thickness of the gauge arc |
| `gauge.arcMinWidth` | `gaugeArcMinWidth` | number | `null` | Minimum thickness of multi-gauge arcs |
| `gauge.fullCircle` | `gaugeFullCircle` | boolean | `0` | Draw the gauge as a full circle instead of a half arc |
| `gauge.title` | `gaugeTitle` | text | `null` | Label in the center of the gauge |
| `gauge.axisLabels` | `gaugeAxisLabels` | boolean | `1` | Show the tick labels under the gauge |

#### Chart — grid, legend, line, tooltip

| Setting (region `d3JSchart`) | Per-item name | Type | Possible values / example | What it does |
|------------------------------|---------------|------|---------------------------|--------------|
| `grid.x` | `gridX` | boolean | `1` | Grid lines for the x axis |
| `grid.y` | `gridY` | boolean | `1` | Grid lines for the y axis |
| `legend.show` | `legendShow` | boolean | `1` | Legend on/off (the demo catalog suppresses it for gauge, treemap, heatmap and sankey — their marks are value-/flow-colored, not series-colored) |
| `legend.position` | `legendPosition` | text | `bottom`, `right`, `inset` | Where the legend sits (pie and donut read best on the right) |
| `line.step` | `lineStep` | text | `step`, `step-after`, `step-before` | The stair shape of step and area-step charts |
| `tooltip.show` | `tooltipShow` | boolean | `1` | Tooltip on/off |
| `tooltip.grouped` | `tooltipGrouped` | boolean | `0` | Grouped shows all series values of one point in a single tooltip |

#### Chart — x axis and its ticks

| Setting (region `d3JSchart`) | Per-item name | Type | Possible values / example | What it does |
|------------------------------|---------------|------|---------------------------|--------------|
| `x.show` | `xShow` | boolean | `1` | X axis visible? (arc-family charts have no x geometry, so the band stays hidden for them) |
| `x.label` | `xLabel` | text | `"Month"` | Title of the x axis |
| `x.type` | `xType` | text | `indexed`, `category`, `timeseries` | Where the tick values come from: `indexed` generates its own, `category` takes the data values, `timeseries` reads dates |
| `x.timeFormat` | `xTimeFormat` | text | `"ts iso"` | Time format of a `timeseries` x axis (JavaScript notation) |
| `x.axisHeight` | `xAxisHeight` | number | `40` | Reserved height of the x axis band |
| `x.tick.cutAfter` | `xTickCutAfter` | number | `10` | Maximum length of a tick label before it is cut |
| `x.tick.maxNumber` | `xTickMaxNumber` | number | `12` | Maximum number of x ticks |
| `x.tick.rotation` | `xTickRotation` | number | `45` | Rotation of the tick labels in degrees |
| `x.tick.autoRotate` | `xTickAutoRotate` | boolean | `1` | Rotate tick labels automatically depending on length and chart size |
| `x.tick.multiline` | `xTickMultiline` | boolean | `0` | Show tick labels on one or several lines |
| `x.tick.fit` | `xTickFit` | boolean | `1` | Position ticks according to their x value |
| `x.tick.timeFormat` | `xTickTimeFormat` | text | `"%m-%d %H:%M"` | Time format of the ticks of a `timeseries` x axis |

#### Chart — y axes

| Setting (region `d3JSchart`) | Per-item name | Type | Possible values / example | What it does |
|------------------------------|---------------|------|---------------------------|--------------|
| `y.label` | `yLabel` | text | `"Y Axis"` | Title of the y axis |
| `y.min`, `y.max` | `yMin`, `yMax` | number | `0`, `300` | Value range of the y axis |
| `y.log` | `yLog` | boolean | `0` | Logarithmic y axis |
| `y.unit` | `yUnit` | text | `"%"` | Unit suffix appended to the y labels |
| `y.tick.maxNumber` | `yTickMaxNumber` | number | `10` | Maximum number of y ticks |
| `y2.label` | `y2Label` | text | `"Y2 Axis"` | Title of the second y axis — a series joins it with `"yAxis": "y2"` |
| `y2.min`, `y2.max` | `y2Min`, `y2Max` | number | `0`, `100` | Value range of the second y axis |
| `y2.log` | `y2Log` | boolean | `0` | Logarithmic second y axis |
| `y2.unit` | `y2Unit` | text | `"%"` | Unit suffix of the second y axis |
| `y2.tick.maxNumber` | `y2TickMaxNumber` | number | `10` | Maximum number of y2 ticks |

#### Chart — zoom

| Setting (region `d3JSchart.zoom`) | Per-item name | Type | Possible values / example | What it does |
|-----------------------------------|---------------|------|---------------------------|--------------|
| `zoom.enabled` | `zoomEnabled` | boolean | `1` | Allow zooming the chart |
| `zoom.type` | `zoomType` | text | `subchart`, `scroll`, `drag` | How the user zooms: a subchart below, the scroll wheel, or a drag selection |
| `zoom.rescale` | `zoomRescale` | boolean | `0` | Re-fit the y axis while zooming |

Note on per-type support: the subchart (and the scroll/drag zoom) applies to the axis-based chart types — billboard.js 4.2 draws no subchart for `boxplot`, `bullet`, `heatmap` or `sankey` whatever `zoomType` is (the arc family switches zoom off by engine design). For those four types the engine clamps `zoomType` to off and logs one console warning, so no reserved-but-empty subchart region can stay in the item box. `bullet`, `heatmap` and `sankey` carry no zoom at all in billboard 4.2 (no rescalable x axis / no axis) — the engine forces zoom off for them whatever the config says, silently (the clamp is silent because a zoom config on these types is simply ineffective, not wrong).

#### Chart — regions

Status range bands drawn behind the plot (billboard.js `regions`). One array per chart; each entry is one band:

| Entry field | Type | Possible values / example | What it does |
|------------|------|---------------------------|--------------|
| `start` / `end` | text or number | `"Val 1"`, `3` | Band boundaries. On a category x axis (`x.type: category`) use the category values — the engine converts them to their category position, and the band covers the categories from `start` to `end` (both inclusive); on an indexed x axis use numbers. |
| `status` | text | `warning`, `danger`, `info`, `success` | Semantic band color — maps to the theme's status colors (`--ut-status-*`, see "Theme variables"). Ignored when `class` is set. |
| `class` | text | `"my-band"` | Raw CSS class for a custom fill — the escape hatch when the four status colors don't fit; the chart renders as SVG whenever regions are configured, so any page CSS can reach the band. |
| `opacity` | number | `0.1` | Band fill opacity (default: the theme's region fill opacity). |
| `label` | object | `{"text": "Warning", "rotate": true, "color": "#b71c1c"}` | Optional band label (billboard region label: `text`, `text.color`, `rotate`, …). The engine centers the label inside its band by default (fills `center: "x"` when only `text` is given — billboard would otherwise anchor it at the band's left edge, colliding with the y-axis title); an explicit `center`/`x`/`y` wins. |
| `axis` | text | `x`, `y` | Axis the band spans (default `x`). |

Region configuration lives in both spellings: the region `Charts configJSON` (`d3JSchart.regions`) and the per-item `itemConfig.regions` (per-item wins). A configured region list forces SVG rendering for that chart — canvas mode paints one flat fill and ignores per-band classes — so dense canvas charts pay the SVG cost only when they actually use regions.

#### Chart — targets

Reference values drawn as an overlay on the plot — not a billboard series, so they add no legend and no tooltip entry. `target` takes both shapes: a single number draws ONE horizontal line across the plot area; an array draws one tick mark per x category (index-aligned to the categories). Targets are also data-borne — individual rows may carry `target`/`targetColor`, and the data wins per category while the config channel fills the gaps. Scope: a category x axis (`x.type: category`) and a supported chart type (bar, line, spline, step, the area family, scatter, candlestick, boxplot); anything else logs ONE console warning and is ignored. A configured target forces SVG rendering for that chart. While a target is active on a chart, its data labels (the value labels on the marks) are hidden — the marker sits right on the bar tops, where the value labels would collide with it; the marker alone carries the statement.

| Setting (region `d3JSchart`) | Per-item name | Type | Possible values / example | What it does |
|------------------------------|---------------|------|---------------------------|--------------|
| `target` | `target` | number or number[] | `150`, `[120, 140, 160]` | A number draws one horizontal line; an array draws one tick per x category |
| `targetColor` | `targetColor` | text | `"#d9534f"`, `null` | Marker colour; `null`/empty resolves the theme's status danger colour (`--ut-status-danger`) at draw time |
| `targetLabel` | `targetLabel` | text | `"Target"` | Label at the right end of the line (single-number shape only) |

Target configuration lives in both spellings: the region `Charts configJSON` (`d3JSchart.target`) and the per-item `itemConfig.target` (per-item wins). The data-borne targets ride the rows themselves (`target`/`targetColor` fields — see "What each item type expects as data" below).

### Clock settings

Region path = the `clockOptions` section (the `Clock ConfigJSON` attribute), per-item name = the flat key in `itemConfig`.

| Setting (region `clockOptions`) | Per-item name | Type | Possible values / example | What it does |
|--------------------------------|---------------|------|---------------------------|--------------|
| — | `startDate` | date | `"2021-04-13T17:19:53"` | Fix the clock to a point in time; leave empty for the live client time |
| — | `label` | text | `"#date#"` | The label at the top of the clock; `#date#` is replaced by the formatted date |
| — | `label2` | text | `"UTC-02:00"` | The label at the bottom of the clock |
| — | `dateFormat` | text | `"DD.Mon.YYYY"` | Format used by the `#date#` placeholder |
| `shadows` | `shadows` | boolean | `1` | Drop shadows on hands and circle |
| `label.labelColor` | `labelColor` | text | `"#ff0000"` | Color of the top label |
| `label.labelColor2` | `labelColor2` | text | `"#ff0000"` | Color of the bottom label |
| `hour.labelColor` | `hourLabelColor` | text | `"#ff0000"` | Color of the hours label |
| `hour.tickColor` | `hourTickColor` | text | `"#ff0000"` | Color of the hourly ticks |
| `second.label` | `secondLabel` | boolean | `0` | Show a label for the seconds |
| `second.labelColor` | `secondLabelColor` | text | `"#ff0000"` | Color of the seconds label |
| `second.tickColor` | `secondTickColor` | text | `"transparent"` | Color of the seconds ticks |
| `hands.color` | `handColor` | text | `"#ff0000"` | Base color of the hands |
| `hands.hourColor` | `hourHandColor` | text | `"#ff0000"` | Color of the hour hand |
| `hands.minuteColor` | `minuteHandColor` | text | `"#ff0000"` | Color of the minute hand |
| `hands.secondColor` | `secondHandColor` | text | `"#ff0000"` | Color of the second hand |
| `hands.coverSize` | `handsCoverSize` | number | `1` | Size of the cover in the center of the clock |
| `hands.coverFillColor` | `handCoverFillColor` | text | `"#000"` | Fill of that cover |
| `hands.coverStrokeColor` | `handCoverStrokeColor` | text | `"transparent"` | Border of that cover |
| `circle.width` | `circleWidth` | number | `5` | Thickness of the outer circle |
| `circle.color` | `circleColor` | text | `"#fff"` | Border color of the outer circle |
| `circle.fillColor` | `circleFillColor` | text | `"#fff"` | Fill of the outer circle |

### Map settings

Region path = the `mapOptions` section (the `Map ConfigJSON` attribute), per-item name = the flat key in `itemConfig`.

| Setting (region `mapOptions`) | Per-item name | Type | Possible values / example | What it does |
|------------------------------|---------------|------|---------------------------|--------------|
| `tour.enabled` | `tourEnabled` | boolean | `1` | Slowly rotate the globe |
| `tour.direction` | `tourDirection` | text | `left`, `right` | Rotation direction of the globe |
| `tour.speed` | `tourSpeed` | number | `2` | Rotation speed |
| `tour.start` | `tourStart` | number | `-30` | Starting rotation angle |
| `tour.shadowEffect` | `tourShadowEffect` | boolean | `1` | Shadow effect while rotating |
| `circles.color` | `circlesColor` | text | `"#ff0000"` | Default color of the point circles (per-row values override) |
| `circles.radius` | `circlesRadius` | number | `5` | Default radius of the point circles |
| `circles.opacity` | `circlesOpacity` | number | `0.8` | Default opacity of the point circles |
| `circles.opacityHover` | `circlesOpacityHover` | number | `0.65` | Opacity while hovering a circle |
| `circles.shadows` | `circlesShadows` | boolean | `0` | Shadow effect on the circles |
| `map.centerLongitude` | `mapCenterLongitude` | number | `8` | Longitude the projection starts centered on |
| `map.centerLatitude` | `mapCenterLatitude` | number | `50` | Latitude the projection starts centered on |
| `map.initialZoom` | `mapInitialZoom` | number | `1` | Starting zoom level |
| `map.zoomEnabled` | `mapZoomEnabled` | boolean | `1` | Whether the user may zoom the map |
| `map.color` | `mapColor` | text | `"#1976d2"` | Fill color of the countries |
| `map.stroke` | `mapStroke` | text | `"#fff"` | Border color of the countries |
| `map.strokeWidth` | `mapStrokeWidth` | text | `"0.5px"` | Border width of the countries |
| `map.shadows` | `mapShadows` | boolean | `1` | Shadow effect on the map |

### Calendar settings

Calendar settings use the same names in both layers (region section `calendarOptions`, the `Calendar ConfigJSON` attribute, and per-item `itemConfig`).

| Setting | Type | Possible values / example | What it does |
|---------|------|---------------------------|--------------|
| `eventLimitPerDay` | number | `2` | Events shown per day before the "+n more" submenu |
| `viewType` | text | `dayGridMonth`, `dayGridWeek`, `timeGridWeek`, `listWeek`, `listMonth`, `listDay` | The calendar view: month table, week columns, time grid, or list views |
| `displayTime` | boolean | `1` | Show times, not only dates |
| `hours12` | boolean | `0` | 12-hour or 24-hour display |
| `timeGridStartTime` | text | `"06:00:00"` | Where the time grid is scrolled to |

### Table settings

The table look is configured once per dashboard in the `Table ConfigJSON` attribute (section `table`); there are no per-item table settings.

| Setting (region `table`) | Type | Possible values / example | What it does |
|--------------------------|------|---------------------------|--------------|
| `header.text` | text | `"Column"` | Header cell text (required per column) |
| `header.background` | text | `"#eee"` | Header cell background |
| `header.color` | text | `"#000"` | Header cell text color |
| `header.textAlign` | text | `left`, `center`, `right` | Header cell text alignment |
| `header.border` | text | `"1px solid #ccc"` | Header cell border |
| `cells.background` | text | `null` | Background of every body cell |
| `cells.color` | text | `null` | Text color of every body cell |
| `cells.textAlign` | text | `left`, `center`, `right` | Text alignment of every body cell |
| `cells.border` | text | `null` | Border of every body cell |
| `evenRow.background` | text | `null` | Background of the even body rows |
| `evenRow.color` | text | `null` | Text color of the even body rows |
| `evenRow.textAlign` | text | `left`, `center`, `right` | Text alignment of the even body rows |
| `evenRow.borderBottom` | text | `null` | Bottom border of the even body rows |
| `oddRow.background` | text | `null` | Background of the odd body rows |
| `oddRow.color` | text | `null` | Text color of the odd body rows |
| `oddRow.textAlign` | text | `left`, `center`, `right` | Text alignment of the odd body rows |
| `oddRow.borderBottom` | text | `null` | Bottom border of the odd body rows |

### Link targets

Every setting that opens a link on click (`link` plus its target field) accepts the same target values: `_blank` (new window/tab — the default), `_parent`, `_self`, `_top`, or the name of a window.

### What each item type expects as data

| `itemType` | Shape | Fields per row / object |
|------------|-------|--------------------------|
| `chart` | list of series | `seriesID` (required, names the series), `label`, `type`/`yAxis` (`y` or `y2`), `x` values (required), `y` values (required); candlestick adds `open`/`high`/`low`/`close`, area-range adds `high`/`mid`/`low`, bubble adds `z` (radius), boxplot adds the boxValues-prefixed flat quintile keys `boxValuesMin`/`boxValuesP25`/`boxValuesMedian`/`boxValuesP75`/`boxValuesP95`/`boxValuesMax` (the engine assembles them per cell); heatmap/sankey use the plain scalar shape — one row per y-category (seriesID) / source node, `x` = category / target node; optional `color`, `link`, `linkTarget`, `tooltip`, and the data-borne target fields `target`/`targetColor` (per-row reference values — see "Chart — targets") |
| `calendar` | list of events | `title`, `start`, `end` (required); optional `color`, `textColor`, `link`, `linkTarget`, `details` (tooltip text) |
| `map` | list of points | `radius`, `latitude`, `longitude`; optional `color`, `tooltip`, `link`, `linkTarget` |
| `calendarheatmap` | list of days | `date` (ISO), `value` (drives the color scale); optional `color`, `link`, `linkTarget`, `tooltip` |
| `table` | object `{header, data}` | `header`: one entry per column (`text` required, plus `background`, `color`, `textAlign`, `border`); `data`: the rows, each cell with the same fields |
| `list` | list of rows | `title`, `text`; grouping via `group`, `groupColor`, `groupBackColor`; icon via `icon`/`iconText`/`iconColor`/`iconBackColor`; `link`, `linkTarget` |
| `badge` | list of KPI badges | `title`, `titleColor`, `icon`, `iconColor`, `value`, `valueColor`, `link`, `linkTarget` |
| `card` | list of cards | `icon`/`iconText`/`iconColor`/`iconBackColor`, `value`, `valueSmall`, `footer`, `link`, `linkTarget` |
| `html` | list of frames (slideshow) | `html` (required), `duration` (seconds until the next frame) |
| `note` | object | `text` — the note editor content |
| `clock` | not used | the clock's content travels via the settings above (`startDate`, `label`, `label2`) |

## Theme variables (bridge.css / APEX Universal Theme)

The dashboard's look is derived from APEX Universal Theme CSS variables, not from its own palette. Inside an APEX app the installed theme defines them (most are adjustable via Theme Roller), so the dashboard themes itself to match the app automatically. When running outside APEX — the dev harness or any standalone page — `dev-harness/css/bridge.css` defines the same variables, so editing that file (or overriding the tokens on your own page) restyles the dashboard. The shipped `css/style.css` also carries zero-specificity `:where(:root)` fallbacks for the typography and component/palette tokens (same values as bridge.css), so even older APEX releases or custom themes that don't define them render correctly.

The variables that control the main parts of the dashboard:

### Card / region geometry and colors

| Variable | Harness default (bridge.css) | What it controls |
|----------|------------------------------|------------------|
| `--ut-component-background-color` | `#fff` | Item card background; also the halo stroke behind billboard axis/legend text so labels stay readable over the card |
| `--ut-component-text-default-color` | `#000` | Item card text color; billboard axis, tick and legend label fill |
| `--ut-component-border-color` | `rgba(0,0,0,.075)` | Item card border; table header/body cell borders; the clock's outer ring |
| `--ut-component-border-radius` | `12px` | Item card corner rounding (and the marked-item flag corner, billboard tooltip); `--a-button-border-radius` derives from it for the corner options links |
| `--ut-component-border-width` | `0px` | Item card border width — the col box contract: the item element subtracts this from its content height so every col lands exactly on its declared min-height |
| `--ut-component-box-shadow` | `0 1.5rem 3rem -1.5rem rgba(0,0,0,0.3)` | Item card drop shadow; billboard tooltip shadow |

### Text scale

| Variable | Harness default (bridge.css) | What it controls |
|----------|------------------------------|------------------|
| `--ut-text-subheading-xs-font-size` / `-font-weight` / `-line-height` | `1rem` / `700` / `1.25rem` | Item title (`.bida-item-title-text`) |
| `--ut-text-body-xs-font-size` / `-line-height` | `.75rem` / `1rem` | HTML item body, chart tooltip, note editor body, engine tooltip (`.rw-tooltip`) |
| `--ut-text-body-sm-font-size` / `-line-height` | `.875rem` / `1rem` | List item title, table cells, note `<h2>` |
| `--ut-text-body-lg-font-size` / `-line-height` | `1.125rem` / `1.5rem` | Note `<h1>` |
| `--ut-base-font-size` / `--ut-base-line-height` | `1rem` / `1.25rem` | Theme base-metric tokens, defined for completeness — dashboard body text inherits the host page's font, so these matter mainly on host pages that consume UT tokens |

### Font, palette, buttons

| Variable | Harness default (bridge.css) | What it controls |
|----------|------------------------------|------------------|
| `--a-base-font-family` | system font stack | SVG text in charts and the clock labels |
| `--u-color-1` … `--u-color-10` (+ `--u-color-N-contrast`) | Iris palette | The multi-series chart color pattern (the engine wraps series indices modulo 10 onto the palette); badge default icon color |
| `--ut-palette-primary` | `#00688c` | Hover tint of card/list/table rows and the keyboard focus ring; default fill of map point circles, uncolored calendar events and list group headers |
| `--ut-body-nav-background-color` / `--ut-body-nav-text-color` | `#302d2a` / `#fff` | The theme's navbar color pair — the dashboard reuses it for the billboard tooltip body/header and the engine tooltip background |
| `--ut-body-text-color` | `#212121` | Clock label fill; billboard gauge min/max arcs and button glyphs |
| `--a-button-border-radius` (and the `--a-button-*` family) | derived from `--ut-component-border-radius` | Corner rounding of the item corner options links; the `.t-Button` rules in bridge.css (harness navbar buttons) consume the rest of the family (background, hover, border, font size, padding) |

### Chart region status colors

| Variable | Harness default (bridge.css) | What it controls |
|----------|------------------------------|------------------|
| `--ut-status-warning` | `#d59e00` | Fill of chart region bands with `status: "warning"` (`.bida-chart-region--warning`, `css/items/charts.css`) |
| `--ut-status-danger` | `#b71c1c` | Fill of chart region bands with `status: "danger"` |
| `--ut-status-info` | `#4ea5d9` | Fill of chart region bands with `status: "info"` |
| `--ut-status-success` | `#248347` | Fill of chart region bands with `status: "success"` |

The four tokens feed the chart region bands only (see "Chart — regions" above). APEX Universal Theme defines its own status colors under different names — if your theme exposes them, map the tokens to yours (override the four variables on your page); the harness defaults are neutral stand-ins.

## Important clarification

**My work in the development team of Oracle APEX is in no way related to my open source projects or the plug-ins on apex.world! All plug-ins are built in my spare time and are not supported by Oracle!**