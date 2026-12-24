const LINK = "https://ronnyweiss.app";

const getItemHeight = (pSize = 1) => {
   return pSize * 100;
};
// Spread demo events across the current month so the calendar never looks empty
const generateCurrentMonthEvents = (count) => {
   const now = new Date(),
      year = now.getFullYear(),
      month = now.getMonth(),
      daysInMonth = new Date(year, month + 1, 0).getDate(); // total number of days in the current month
   let take = count || 10; // clamp to at most one event per day

   if (take > daysInMonth) { take = daysInMonth; }

   let gap = Math.floor(daysInMonth / (take + 1)); // spacing between event days

   if (gap < 1) { gap = 1; }

   const events = []; // collect generated event objects

   for (let i = 1; i <= take; i++) {
      let day = i * gap; // compute the calendar day for this event
      if (day > daysInMonth) { day = daysInMonth; } // snap to last day of month

      const startH = 9 + Math.floor(i / 2), // stagger start times from 09:00 onward
         endH = startH + 2; // 2-hour event duration

      events.push({
         title: 'Event ' + i,
         start: [year, String(month + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-') + 'T' + String(startH).padStart(2, '0') + ':00:00',
         end: [year, String(month + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-') + 'T' + String(endH).padStart(2, '0') + ':00:00',
         color:  getComputedStyle(document.documentElement).getPropertyValue("--u-color-" + i).trim(),
         textColor: 'white',
         details: 'Demo event on ' + [year, String(month + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-')
      });
   }
   return events;
}
// Heatmap palette (low to high density) + the value→color mapping — the single
// source of truth shared by generateCalendarHeatmapData and jitterHeatmapEntries
const heatmapPalette = ["#c6e9b2", "#8bd867", "#42b63c", "#2c8219"];
const heatmapColorForValue = (pValue) => {
   const idx = pValue > 35 ? 3 : pValue > 20 ? 2 : pValue > 10 ? 1 : 0;
   return heatmapPalette[idx];
};
// Spread demo values across the last 12 months so the calendar heatmap is
// never empty, regardless of when the dashboard is opened.
// Colors use a light-green palette (like GitHub's contribution graph).
const generateCalendarHeatmapData = () => {
   const now = new Date(),
      year = now.getFullYear(),
      month = now.getMonth(),
      days = [];
   // Build entries for every day in the last 12 months (the heatmap's display
   // window — it spans two calendar years for most opening dates, so no year
   // filter here: the element renders the rolling window as-is)
   for (let offset = 12; offset >= 0; offset--) {
      const d = new Date(year, month - offset, 1),
         y = d.getFullYear(),
         m = d.getMonth(),
         daysInMonth = new Date(y, m + 1, 0).getDate();
      for (let day = 1; day <= daysInMonth; day++) {
         // ~40% of days have activity, values weighted toward lower density
         const r = Math.random();
         if (r > 0.4) {
            const value = Math.floor(Math.random() * 50) + 1;
            days.push({
               date: [y, String(m + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-'),
               value: value,
               color: heatmapColorForValue(value),
               tooltip: "Demo activity on " + [y, String(m + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-'),
               link: LINK,
               linkTarget: "_blank"
            });
         }
      }
   }
   return days;
}
// Generate demo points for the d3 world map — random positions and radii;
// colors cycle through the APEX UT palette (--u-color-1..10) like the calendar.
const generateMapData = (count) => {
   const pts = [];
   for (let i = 0; i < (count || 55); i++) {
      pts.push({
         "radius": 8 + Math.floor(Math.random() * 8),
         "latitude": Math.floor(Math.random() * 140) - 70,
         "longitude": Math.floor(Math.random() * 360) - 180,
         "color": getComputedStyle(document.documentElement).getPropertyValue("--u-color-" + ((i % 10) + 1)).trim(),
         "tooltip": `This is tooltip ${i + 1}`,
         "link": LINK,
         "linkTarget": "_blank"
      });
   }
   return pts;
}
// ---------------------------------------------------------------------------
// generic chart value generator — ONE implementation for every value-based
// billboard chart type (line/spline/step/area/area-spline/area-step/bar/pie/
// donut/gauge/polar/radar/funnel/treemap/bullet): the engine maps rows to billboard
// columns (one column per seriesID, values from y), so the row shape
// {seriesID, label, type, x, y, ...} is the single contract. pOpts:
// - type: the row type (a billboard chart type)
// - seriesCount / seriesNames: series to generate (default 3 x "Series N")
// - valueCount: x categories per series (default 1)
// - minValue / maxValue: random magnitude range (default 20..220)
// - groupID: "none" (default) | "shared" (one group for all series) |
//   "perSeries" (each series its own group — gauge segmentation)
// - linkTarget: optional row link target
// ---------------------------------------------------------------------------
const generateValueChartData = (pOpts) => {
   const o = pOpts || {},
      seriesNames = o.seriesNames || Array.from({ length: o.seriesCount || 3 }, (_, s) => `Series ${s + 1}`),
      valueCount = o.valueCount || 1,
      minValue = typeof o.minValue === "number" ? o.minValue : 20,
      maxValue = typeof o.maxValue === "number" ? o.maxValue : 220,
      arr = [];
   seriesNames.forEach((name) => {
      for (let v = 1; v <= valueCount; v++) {
         const row = {
            "seriesID": name,
            "label": name,
            "yAxis": "y",
            "type": o.type,
            "link": LINK,
            "color": null,
            "x": `Val ${v}`,
            "y": minValue + Math.floor(Math.random() * (maxValue - minValue))
         };
         if (o.linkTarget) {
            row.linkTarget = o.linkTarget;
         }
         if (o.groupID === "shared") {
            row.groupID = 2;
         } else if (o.groupID === "perSeries") {
            row.groupID = name;
         }
         arr.push(row);
      }
   });
   return arr;
};
// ---------------------------------------------------------------------------
// demo-only target derivation — the target examples keep the "target above
// the values" reading: every target is derived from the data (the per-category
// maximum y + a fixed gap), so the ticks/line always sit above the bars/lines.
// Shared by the matrix-bar generator AND the refresh jitter (jitterChartRows
// re-randomizes every value on each refresh — the data-borne targets must be
// re-derived from the NEW values too, or they would end up inside the data
// after the first refresh)
// ---------------------------------------------------------------------------
const DEMO_TARGET_ABOVE_GAP = 15;
const deriveTargetsAboveValues = (pRows) => {
    if (!Array.isArray(pRows)) {
        return pRows;
    }
    const catMaxY = {};
    pRows.forEach((row) => {
        if (row && typeof row.y === "number" && typeof row.x === "string") {
            catMaxY[row.x] = catMaxY[row.x] === undefined ? row.y : Math.max(catMaxY[row.x], row.y);
        }
    });
    return pRows.map((row) => {
        if (row && typeof row.target === "number" && catMaxY[row.x] !== undefined) {
            return Object.assign({}, row, { target: catMaxY[row.x] + DEMO_TARGET_ABOVE_GAP });
        }
        return row;
    });
};
// 3 series x 10 values, one shared group (the segmented ring / grouped pie)
const generatePieChartData = () => generateValueChartData({ type: "pie", groupID: "shared", linkTarget: "_blank" });
// 3 separate gauges — per-series grouping draws the segmented full-circle ring
const generateGaugeChartData = () => generateValueChartData({ type: "gauge", valueCount: 1, groupID: "perSeries", minValue: 10, maxValue: 100 });
// a classic single-arc gauge — ONE series without grouping, so billboard draws
// a true gauge arc (partial circle, min/max extent labels) instead of the ring
const generateClassicGaugeChartData = () => generateValueChartData({ type: "gauge", seriesNames: ["Gauge"], valueCount: 1, minValue: 10, maxValue: 100 });
// 3 series x 10 values, same row shape as the pie generator (the uniform type
// drives billboard's data.type)
const generatePolarChartData = () => generateValueChartData({ type: "polar", groupID: "shared", linkTarget: "_blank" });
// 3 series x 6 categories — the x categories become the radar axes
// (billboard draws its own axis text for radar — the x-axis config does not apply)
const generateRadarChartData = () => generateValueChartData({ type: "radar", valueCount: 6, linkTarget: "_blank" });
// one tile per row — billboard's treemap conversion makes one tile per data
// column (value = the column's first value) and the engine builds one column
// per unique seriesID — so a unique seriesID per row yields one tile per row;
// the x column is excluded from the tiles, so all rows share the same x value
const generateTreemapChartData = () => generateValueChartData({ type: "treemap", seriesNames: ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta"], valueCount: 1, linkTarget: "_blank" });
// ---------------------------------------------------------------------------
// the non-value row shapes — each carries the extra fields billboard's ranged
// consumers read (the engine's transportRowValue passes open/high/low/close and
// high/mid/low through to the billboard column values); y carries a representative
// value so the engine's auto-padding measurement has a range to work with
// ---------------------------------------------------------------------------
// candlestick rows — a coherent OHLC random walk: each day's open continues the
// previous close, high/low bracket open/close (per-key independence would
// produce inverted candles)
const generateCandlestickChartData = () => {
   let prevClose = 100;
   return Array.from({ length: 12 }, (_, i) => {
      const open = prevClose,
         close = Math.max(10, open + Math.round((Math.random() - 0.5) * 40));
      prevClose = close;
      return {
         "seriesID": "Candlestick",
         "label": "Candlestick",
         "yAxis": "y",
         "type": "candlestick",
         "link": LINK,
         "linkTarget": "_blank",
         "color": null,
         "x": `Day ${i + 1}`,
         "y": close,
         "open": open,
         "high": Math.max(open, close) + Math.round(Math.random() * 15),
         "low": Math.max(1, Math.min(open, close) - Math.round(Math.random() * 15)),
         "close": close
      };
   });
};
// area-range rows — an ordered high >= mid >= low triple per x category
const generateRangeChartData = (pType) => Array.from({ length: 10 }, (_, v) => {
   const high = 40 + Math.round(Math.random() * 60),
      low = Math.round(Math.random() * high),
      mid = low + Math.round(Math.random() * (high - low));
   return {
      "seriesID": "Range",
      "label": "Range",
      "yAxis": "y",
      "type": pType,
      "link": LINK,
      "linkTarget": "_blank",
      "color": null,
      "x": `Val ${v + 1}`,
      "y": mid,
      "high": high,
      "mid": mid,
      "low": low
   };
});
// scatter points — one series, 20 x categories with random y
const generateScatterChartData = () => Array.from({ length: 20 }, (_, i) => ({
   "seriesID": "Scatter",
   "label": "Scatter",
   "yAxis": "y",
   "type": "scatter",
   "link": LINK,
   "linkTarget": "_blank",
   "color": null,
   "x": `P ${i + 1}`,
   "y": 20 + Math.floor(Math.random() * 200)
}));
// bubble points — 2 series x 15 categories, z = bubble radius
const generateBubbleChartData = () => {
   const arr = [];
   for (let s = 1; s <= 2; s++) {
      for (let v = 1; v <= 15; v++) {
         arr.push({
            "seriesID": `Series ${s}`,
            "label": `Series ${s}`,
            "yAxis": "y",
            "type": "bubble",
            "link": LINK,
            "linkTarget": "_blank",
            "color": null,
            "x": `P ${v}`,
            "y": 20 + Math.floor(Math.random() * 200),
            "z": 5 + Math.floor(Math.random() * 25)
         });
      }
   }
   return arr;
};
// funnel stages — one row per stage (unique seriesID = one segment per stage),
// magnitudes descend like a real funnel
const generateFunnelChartData = () => {
   let value = 1000;
   return ["Visit", "Sign-up", "Trial", "Activation", "Payment", "Retention"].map((stage) => {
      value = Math.max(20, Math.round(value * (0.55 + Math.random() * 0.25)));
      return {
         "seriesID": stage,
         "label": stage,
         "yAxis": "y",
         "type": "funnel",
         "link": LINK,
         "linkTarget": "_blank",
         "color": null,
         "x": "Val 1",
         "y": value
      };
   });
};

// boxplot cells — the quintiles travel as boxValues-prefixed flat row keys
// (boxValuesMin … boxValuesMax); the engine's transportRowValue assembles
// them into the object the billboard boxplot consumer reads; the quintiles
// walk coherently per category
// (min <= p25 <= median <= p75 <= p95 <= max) so the boxes never invert
const generateBoxplotChartData = () => {
   const arr = [];
   ["Group A", "Group B"].forEach((name, s) => {
      let walk = 20 + s * 10;
      ["Mon", "Tue", "Wed", "Thu", "Fri"].forEach((cat) => {
         walk = Math.max(5, walk + Math.round((Math.random() - 0.5) * 20));
         const min = walk,
            p25 = min + 5 + Math.floor(Math.random() * 10),
            median = p25 + 5 + Math.floor(Math.random() * 10),
            p75 = median + 5 + Math.floor(Math.random() * 10),
            p95 = p75 + 5 + Math.floor(Math.random() * 10),
            max = p95 + 5 + Math.floor(Math.random() * 10);
         arr.push({
            "seriesID": name,
            "label": name,
            "yAxis": "y",
            "type": "boxplot",
            "link": LINK,
            "linkTarget": "_blank",
            "color": null,
            "x": cat,
            "y": median,
            "boxValuesMin": min,
            "boxValuesP25": p25,
            "boxValuesMedian": median,
            "boxValuesP75": p75,
            "boxValuesP95": p95,
            "boxValuesMax": max
         });
      });
   });
   return arr;
};
// heatmap (matrix) — one row per y category (seriesID), the x categories shared
// across all rows: the engine's column mapping (col 0 = x header, one column
// per seriesID, values aligned to the x categories) produces exactly the matrix
// shape billboard's heatmap type consumes — here a hours-into-days grid
const generateHeatmapChartData = () => {
   const days = ["Mon", "Tue", "Wed", "Thu", "Fri"],
      hours = ["9am", "10am", "11am", "12pm", "1pm"],
      arr = [];
   hours.forEach((hour) => {
      days.forEach((day) => {
         arr.push({
            "seriesID": hour,
            "label": hour,
            "yAxis": "y",
            "type": "heatmap",
            "link": LINK,
            "linkTarget": "_blank",
            "color": null,
            "x": day,
            "y": Math.floor(Math.random() * 45)
         });
      });
   });
   return arr;
};
// sankey flows — one row per source node (seriesID), x = target node, y = flow
// magnitude; the same matrix mapping as the heatmap, sparse zeros keep the flow
// graph readable instead of a full clique
const generateSankeyChartData = () => {
   const sources = ["Organic", "Paid", "Referral"],
      targets = ["Sign up", "Leave", "Upgrade", "Churn"],
      arr = [];
   sources.forEach((source) => {
      targets.forEach((target, t) => {
         arr.push({
            "seriesID": source,
            "label": source,
            "yAxis": "y",
            "type": "sankey",
            "link": LINK,
            "linkTarget": "_blank",
            "color": null,
            "x": target,
            "y": (sources.indexOf(source) + t) % 3 === 0 ? 0 : 20 + Math.floor(Math.random() * 280)
         });
      });
   });
   return arr;
};

// ---------------------------------------------------------------------------
// demo refresh jitter (harness-only): the demo harnesses call these from their
// ajaxCall() "items" case on EVERY region refresh, so the update paths are
// visibly observable — chart values, calendar event days, table revenue, KPI
// card/badge values and heatmap colors all change per refresh. Each helper
// returns a fresh copy of the payload (the harness assigns the result back to
// the shared fixture, so the value walks accumulate across refreshes like real
// KPI drift). Shape-guarded: unexpected payloads pass through unchanged.
// ---------------------------------------------------------------------------
// chart rows: every numeric leaf is re-randomized (structural keys stay stable);
// the ranged shapes jitter COHERENTLY instead: OHLC rows re-walk (each day's
// open continues the previous close, high/low bracket open/close), range rows
// keep high >= mid >= low — per-key independence would produce inverted
// candles/ranges. The OHLC walk close carries across refreshes (module state)
let bidaDemoOhlcClose = null;
const jitterChartRows = (pRows) => {
   if (!Array.isArray(pRows)) {
      return pRows;
   }
   let ohlcClose = bidaDemoOhlcClose;
   const jitteredRows = pRows.map((row) => {
      if (!row || typeof row !== "object") {
         return row;
      }
      const jittered = Object.assign({}, row);
      if (typeof jittered.open === "number" && typeof jittered.high === "number" && typeof jittered.low === "number" && typeof jittered.close === "number") {
         const open = ohlcClose === null ? jittered.open : ohlcClose,
            close = Math.max(10, open + Math.round((Math.random() - 0.5) * 40));
         ohlcClose = close;
         jittered.open = open;
         jittered.close = close;
         jittered.y = close;
         jittered.high = Math.max(open, close) + Math.round(Math.random() * 15);
         jittered.low = Math.max(1, Math.min(open, close) - Math.round(Math.random() * 15));
         return jittered;
      }
      if (typeof jittered.high === "number" && typeof jittered.mid === "number" && typeof jittered.low === "number") {
         const high = 40 + Math.round(Math.random() * 60),
            low = Math.round(Math.random() * high);
         jittered.high = high;
         jittered.low = low;
         jittered.mid = low + Math.round(Math.random() * (high - low));
         jittered.y = jittered.mid;
         return jittered;
      }
      Object.keys(jittered).forEach((key) => {
         // structural keys must stay stable (series grouping, ordering);
         // target is DERIVED, not independently jittered — the post-pass
         // below re-derives it above the new per-category values
         if (/^(groupID|index|duration|target)$/i.test(key)) {
            return;
         }
         if (typeof jittered[key] === "number") {
            jittered[key] = Math.round(Math.random() * 100);
         }
      });
      return jittered;
   });
   bidaDemoOhlcClose = ohlcClose;
   // the target examples keep their "target above the values" reading on every
   // refresh: re-derive the data-borne targets from the NEW values here
   return deriveTargetsAboveValues(jitteredRows);
};
// numeric text ("$48,200", "87%", "1,247"): ±10% random walk keeping the
// prefix/suffix and thousands grouping; percentages clamp to 0-100, everything
// else clamps at 0
const jitterNumericText = (pText) => {
   if (typeof pText !== "string") {
      return pText;
   }
   const m = /^(\$?)(\d[\d,]*)(%?)$/.exec(pText);
   if (!m) {
      return pText;
   }
   const current = Number(m[2].replace(/,/g, ""));
   if (!isFinite(current)) {
      return pText;
   }
   const delta = Math.max(1, Math.round(Math.abs(current) * 0.1));
   let next = current + (Math.random() < 0.5 ? -delta : delta);
   if (m[3] === "%") {
      next = Math.min(100, Math.max(0, next));
   }
   next = Math.max(0, Math.round(next));
   const grouped = String(next).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
   return m[1] + grouped + m[3];
};
// calendar event date string "YYYY-MM-DDTHH:mm:ss" shifted by whole days,
// clamped into the event's own month (events stay visible in the month grid)
const shiftDemoEventDay = (pDateStr, pDays) => {
   const m = /^(\d{4})-(\d{2})-(\d{2})(T.*)$/.exec(String(pDateStr));
   if (!m) {
      return pDateStr;
   }
   const y = Number(m[1]),
      mo = Number(m[2]) - 1,
      daysInMonth = new Date(y, mo + 1, 0).getDate(),
      nextDay = Math.min(daysInMonth, Math.max(1, Number(m[3]) + pDays));
   return [y, String(mo + 1).padStart(2, "0"), String(nextDay).padStart(2, "0")].join("-") + m[4];
};
// calendar events: ~half of them shift by ±1 day on every refresh — start and
// end move together (durations survive), the details text stays date-consistent
const jitterCalendarEvents = (pEvents) => {
   if (!Array.isArray(pEvents)) {
      return pEvents;
   }
   return pEvents.map((event) => {
      if (!event || typeof event !== "object" || typeof event.start !== "string") {
         return event;
      }
      const jittered = Object.assign({}, event);
      if (Math.random() >= 0.5) {
         return jittered;
      }
      const step = Math.random() < 0.5 ? 1 : -1;
      const oldDate = /^(\d{4}-\d{2}-\d{2})/.exec(jittered.start)[1];
      jittered.start = shiftDemoEventDay(jittered.start, step);
      if (typeof jittered.end === "string") {
         jittered.end = shiftDemoEventDay(jittered.end, step);
      }
      if (typeof jittered.details === "string") {
         jittered.details = jittered.details.split(oldDate).join(/^(\d{4}-\d{2}-\d{2})/.exec(jittered.start)[1]);
      }
      return jittered;
   });
};
// table payload {header, data}: the numeric cell texts (revenue column) walk
const jitterTablePayload = (pPayload) => {
   if (!pPayload || typeof pPayload !== "object" || !Array.isArray(pPayload.data)) {
      return pPayload;
   }
   const rows = pPayload.data.map((row) => {
      if (!Array.isArray(row)) {
         return row;
      }
      return row.map((cell) => {
         if (!cell || typeof cell !== "object" || typeof cell.text !== "string") {
            return cell;
         }
         const jittered = Object.assign({}, cell);
         jittered.text = jitterNumericText(cell.text);
         return jittered;
      });
   });
   return Object.assign({}, pPayload, { data: rows });
};
// KPI card / badge itemData object: the value text ("87%", "1,247") walks
const jitterKpiValue = (pData) => {
   if (!pData || typeof pData !== "object" || Array.isArray(pData) || typeof pData.value !== "string") {
      return pData;
   }
   const jittered = Object.assign({}, pData);
   jittered.value = jitterNumericText(pData.value);
   return jittered;
};
// heatmap entries: the value walks ±25% and the palette color is re-derived
// from the jittered value (heatmapColorForValue — same thresholds as the
// generator, so cell color and tooltip value stay consistent)
const jitterHeatmapEntries = (pEntries) => {
   if (!Array.isArray(pEntries)) {
      return pEntries;
   }
   return pEntries.map((entry) => {
      if (!entry || typeof entry !== "object" || typeof entry.value !== "number") {
         return entry;
      }
      const jittered = Object.assign({}, entry);
      const delta = Math.max(1, Math.round(Math.abs(entry.value) * 0.25));
      jittered.value = Math.max(0, entry.value + (Math.random() < 0.5 ? -delta : delta));
      jittered.color = heatmapColorForValue(jittered.value);
      return jittered;
   });
};
// inject/refresh the current-time span inside an html string (jQuery round-trip —
// replaces an existing span instead of stacking one per refresh)
const injectDemoTimeSpan = (pHtml) => {
   if (typeof pHtml !== "string") {
      return pHtml;
   }
   const tmp$ = $("<div></div>").html(pHtml),
      span$ = tmp$.find(".bida-demo-refresh-time"),
      time = new Date().toLocaleTimeString();
   if (span$.length > 0) {
      span$.text(time);
   } else {
      tmp$.append($("<span></span>").addClass("bida-demo-refresh-time").text(time));
   }
   return tmp$.html();
};
// html item slides: every slide's html carries the current time
const jitterHtmlSlides = (pSlides) => {
   if (!Array.isArray(pSlides)) {
      return pSlides;
   }
   return pSlides.map((slide) => {
      if (!slide || typeof slide !== "object" || typeof slide.html !== "string") {
         return slide;
      }
      const jittered = Object.assign({}, slide);
      jittered.html = injectDemoTimeSpan(slide.html);
      return jittered;
   });
};
// note item {text}: the note editor content carries the current time
const jitterNoteItemData = (pData) => {
   if (!pData || typeof pData !== "object" || typeof pData.text !== "string") {
      return pData;
   }
   const jittered = Object.assign({}, pData);
   jittered.text = injectDemoTimeSpan(pData.text);
   return jittered;
};
// table item chrome example (harness-only): title, subtext and options link
// carry the current time on every refresh, so the engine's chrome reconciliation
// (title/subtext are get-or-create + content-replace, options links are
// remove/recreate — all re-derived from the payload on every draw) is observable.
// Mutates the item in place (the harness already mutates the shared fixture);
// the base title is recovered by stripping the time suffix, so repeated
// refreshes never stack.
const jitterTableItemChrome = (pItem) => {
   if (!pItem || typeof pItem !== "object") {
      return pItem;
   }
   const time = new Date().toLocaleTimeString();
   // title: "Data Table" -> "Data Table 10:50:57" (suffix replaced, not stacked)
   const baseTitle = String(pItem.title || "").replace(/\s*\d{1,2}:\d{2}:\d{2}$/, "");
   pItem.title = baseTitle + " " + time;
   // subtext 1 + options link: updated on every refresh — but only while the demo
   // chrome toggle is visible; when it is hidden the toggle deletes these keys on
   // all items and the jitter must not silently re-add them on the table
   if (bidaDemoChrome.hidden) {
      delete pItem.subText1;
      delete pItem.optionsLink;
   } else {
      pItem.subText1 = "Subtext updated at " + time;
      pItem.optionsLink = "javascript:void(0)//" + time;
   }
   return pItem;
};
// map points: latitude/longitude random-walk per refresh (±8°, clamped to the
// generator's ranges) so the world map visibly updates — the element's in-place
// path rebinds the circles via the d3 join while the tour keeps rotating (the
// structure key is data-independent, so a refresh never rebuilds the svg)
const jitterMapPoints = (pPoints) => {
   if (!Array.isArray(pPoints)) {
      return pPoints;
   }
   return pPoints.map((point) => {
      if (!point || typeof point !== "object") {
         return point;
      }
      const jittered = Object.assign({}, point);
      if (typeof jittered.latitude === "number") {
         jittered.latitude = Math.max(-70, Math.min(70, jittered.latitude + (Math.random() * 16 - 8)));
      }
      if (typeof jittered.longitude === "number") {
         jittered.longitude = Math.max(-180, Math.min(180, jittered.longitude + (Math.random() * 16 - 8)));
      }
      return jittered;
   });
};

const data = {
   "items": [
      {
         "itemID": "calendar",
         "itemType": "calendar",
         "title": "Event Calendar",
         "itemClasses": "my-super-nice-looking-css-styles",
         "titleIcon": "fa-calendar-o",
         "colSpan": 4,
         "height": getItemHeight(4),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemData": generateCurrentMonthEvents(10),
      },
      {
         "itemID": "cards",
         "itemType": "card",
         "title": "KPI Cards",
         "titleIcon": "fa-cube",
         "colSpan": 2,
         "height": getItemHeight(2),
         "oversize": 0,
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemData": {
            "title": "Target",
            "icon": "fa-gear",
            "value": "87%",
            "footer": "This is a Dashboard KPI Card",
            "link": LINK,
            "linkTarget": "_blank"
         }
      },
      {
         "itemID": "cards",
         "itemType": "card",
         "title": "KPI Cards",
         "titleIcon": "fa-cube",
         "colSpan": 2,
         "height": getItemHeight(2),
         "oversize": 0,
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemData": {
            "icon": "https://raw.githubusercontent.com/RonnyWeiss/APEX-Advent-Calendar/master/img/thumb/02.jpg",
            "iconColor": "white",
            "iconBackColor": null,
            "value": "82%",
            "footer": "This is a Dashboard KPI Card",
            "link": LINK
         }
      },
      {
         "itemID": "map",
         "itemType": "map",
         "title": "D3 Map Region",
         "titleIcon": "fa-globe",
         "colSpan": 4,
         "height": getItemHeight(4),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemConfig": {

         },
         "itemData": generateMapData(55),
      },
      {
         "itemID": "area-chart1",
         "title": "Area-spline chart loaded sync, zoom type drag and custom Tooltips",
         "itemType": "chart",
         "colSpan": 4,
         "isAsync": 1,
         // demo: the per-item refresh control IS the engine's options-link chrome —
         // the href calls the region API the engine registers (apex.region("<static ID>")
         // .refreshItem("<itemID>"), the same call an APEX 21.2+ dynamic action makes);
         // the engine resolves the item by its item-id attribute and fires the per-item
         // async refresh path; the region static ID is baked into the href (demo value
         // "plugin" — a real app uses its own region static ID)
         "optionsLink": "javascript:apex.region('plugin').refreshItem('area-chart1')",
         "optionsLinkIcon": "fa-refresh",
         "height": getItemHeight(4),
         "itemConfig": {
            "gridX": 1,
            "gridY": 1,
            "legendShow": 1,
            "legendPosition": "bottom",
            "rotateAxis": null,
            "showDataPoints": 1,
            "xTickCutAfter": 30,
            "xTickMaxNumber": 15,
            "tooltipShow": 1,
            "tooltipGrouped": 1,
            "xLabel": "X Axis",
            "xType": "category",
            "yLabel": "Y Axis",
            "yMax": null,
            "yMin": null,
            "y2Label": "Y2 Axis",
            "y2Max": null,
            "y2Min": null,
            "zoomEnabled": 1,
            "zoomType": "drag"
         }
      },
      {
         "itemID": "list",
         "itemType": "list",
         "title": "Item Lists",
         "titleIcon": "fa-list",
         "colSpan": 4,
         "oversize": 0,
         "height": getItemHeight(3),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemData": [
            {
               "title": "List item 1",
               "text": "This is a list item. You can set font-apex or images as icons",
               "icon": "fa-apex",
               "group": "A",
               "iconColor": "white",
               "iconBackColor": null,
               "link": LINK,
               "linkTarget": "_blank"
            },
            {
               "title": "List item 2",
               "text": "This is a list item. You can set font-apex or images as icons",
               "icon": "fa-apex",
               "group": "A",
               "iconColor": "white",
               "iconBackColor": null,
               "link": LINK
            },
            {
               "title": "List item 3",
               "text": "This is a list item. You can set font-apex or images as icons",
               "icon": "fa-apex",
               "group": "B",
               "iconColor": "white",
               "iconBackColor": null,
               "link": LINK
            }
         ]
      },
      {
         "itemType": "clock",
         "colSpan": 2,
         "height": getItemHeight(2),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "title": null,
         "itemConfig": {
            "labelColor": null,
         },
         "itemData": {
            "startDate": "2021-04-13T17:19:53",
            "label": "#date#",
            "label2": "UTC-02:00"
         }
      },
      {
         "itemID": "piechart",
         "title": "Pie Chart",
         "titleIcon": "fa-pie-chart",
         "itemType": "chart",
         "colSpan": 2,
         "height": getItemHeight(2),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemConfig": {
            "legendShow": 1,
            "legendPosition": "right",
            "xShow": 0
         },
         "itemData": generatePieChartData(),
      },
      {
         "itemID": "calendarHeatMap",
         "itemType": "calendarheatmap",
         "title": "Calendar Heatmap",
         "titleIcon": "fa-calendar-o",
         "colSpan": 6,
         "height": getItemHeight(2),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemData": generateCalendarHeatmapData()
      },
      {
          "itemID": "badge1",
          "itemType": "badge",
          "title": "KPI Badge",
          "titleIcon": "fa-bullseye",
          "colSpan": 2,
          "height": getItemHeight(2),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
          "itemData": {
             "title": "Target",
             "icon": "fa-cloud",
             "value": "87%"
          }
       },
      {
          "itemID": "table1",
          "itemType": "table",
          "title": "Data Table",
          "titleIcon": "fa-table",
          "colSpan": 4,
          "height": getItemHeight(4),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
          "itemData": {
             "header": [
                { "text": "Name" },
                { "text": "Region", "textAlign": "center" },
                { "text": "Revenue", "textAlign": "right" },
                { "text": "Status" }
             ],
             "data": [
                [
                   { "text": "Acme Corp" },
                   { "text": "EMEA", "textAlign": "center" },
                   { "text": "$48,200", "textAlign": "right" },
                   { "text": "Active", "color": "#2c8219" }
                ],
                [
                   { "text": "Globex Inc" },
                   { "text": "AMER", "textAlign": "center" },
                   { "text": "$31,500", "textAlign": "right" },
                   { "text": "Active", "color": "#2c8219" }
                ],
                [
                   { "text": "Initech LLC" },
                   { "text": "APAC", "textAlign": "center" },
                   { "text": "$12,800", "textAlign": "right" },
                   { "text": "Pending", "color": "#d4a017" }
                ],
                [
                   { "text": "Umbrella Co" },
                   { "text": "EMEA", "textAlign": "center" },
                   { "text": "$8,300", "textAlign": "right" },
                   { "text": "Inactive", "color": "#c0392b" }
                ]
             ]
          }
       },
      {
         "itemID": "noteitem1",
         "itemType": "note",
         "title": "Here you can add and save short notes",
         "colSpan": 4,
         "height": getItemHeight(2),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "oversize": 0,
         "itemData": {
            "text": "<div><b>Here you can enter notes or tasks that need to be done</b></div><div><b><br></b></div><div><div><ol><li><strike>Cleanup the kitchen</strike></li><li>Weekly shopping</li><li><b>Call grandma</b></li></ol></div></div>"
         }
      },
      {
         "itemID": "html",
         "itemType": "html",
         "title": "HTML Region (Slideshow with Autoplay)",
         "titleIcon": "fa-code",
         "colSpan": 4,
         "height": getItemHeight(4),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "oversize": 0,
         "itemData": [
            {
               "html": "<h2>You can add HTML here!</h2>",
               "duration": 20
            },
            {
               "html": "<h2>You can add HTML or an iFrame here here!</h2>",
               "duration": 20
            }
         ]
      },
      {
         "itemID": "gaugechart",
         "itemType": "chart",
         "title": "Gauge Chart",
         "titleIcon": "fa-dial-gauge-chart",
         "colSpan": 2,
         "height": getItemHeight(2),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemConfig": {
            "legendShow": 0,
            "legendPosition": "bottom",
            "xShow": 0
         },
         "itemData": generateGaugeChartData(),
      },
      {
         "itemID": "gaugechart-single",
         "itemType": "chart",
         "title": "Gauge Chart (single arc)",
         "titleIcon": "fa-dial-gauge-chart",
         "colSpan": 2,
         "height": getItemHeight(2),
         "optionsLink": "javascript:alert('You clicked an item options link. In the APEX production application this would open the Form - Material BI Dashboard dialog (page 1010).')",
         "optionsLinkIcon": "fa-gear",
         "itemConfig": {
            "legendShow": 0,
            "xShow": 0,
            "gaugeMin": 0,
            "gaugeMax": 100,
            "gaugeType": "single",
            "gaugeFullCircle": false,
            "gaugeAxisLabels": 1
         },
         "itemData": generateClassicGaugeChartData(),
      }
   ]
};

// ---------------------------------------------------------------------------
// demo chrome toggle (harness-only): show/hide subtext 1+2 and options link
// 1+2 for ALL non-async items. The navbar "Toggle item chrome" button calls
// toggleDemoItemChrome() and then triggers the region refresh — the engine re-derives
// the chrome from the payload on every draw (a dropped key removes the stale
// node, an added key re-creates it), so the toggle exercises the engine's
// chrome reconciliation. The async chart item is excluded on purpose: its
// optionsLink IS the per-item refresh trigger and must stay stable.
// ---------------------------------------------------------------------------
const bidaDemoChrome = { hidden: false, fixture: {} };
const bidaDemoChromeKeys = ["subText1", "subText2", "optionsLink", "optionsLinkTop"];
const bidaDemoChromePlaceholders = {
   subText1: "Subtext 1 (toggled)",
   subText2: "Subtext 2 (toggled)",
   optionsLink: "javascript:void(0)//toggled-options-link",
   optionsLinkTop: "javascript:void(0)//toggled-options-link-top"
};
// snapshot the fixture's original chrome values at load — before any refresh/jitter
// mutates the items — so "show" restores what the fixture provided (e.g. the gear
// dialog links) instead of inventing values
if (data && Array.isArray(data.items)) {
   data.items.forEach((item, idx) => {
      if (!item) {
         return;
      }
      const snapKey = (item.itemID || "item") + "#" + idx;
      bidaDemoChrome.fixture[snapKey] = {};
      bidaDemoChromeKeys.forEach((key) => {
         if (item[key] !== undefined) {
            bidaDemoChrome.fixture[snapKey][key] = item[key];
         }
      });
   });
}
function toggleDemoItemChrome() {
   bidaDemoChrome.hidden = !bidaDemoChrome.hidden;
   if (!data || !Array.isArray(data.items)) {
      return;
   }
   data.items.forEach((item, idx) => {
      // except the async chart(s): their optionsLink is the refresh trigger
      if (!item || item.isAsync === 1) {
         return;
      }
      const snap = bidaDemoChrome.fixture[(item.itemID || "item") + "#" + idx] || {};
      bidaDemoChromeKeys.forEach((key) => {
         if (bidaDemoChrome.hidden) {
            delete item[key];
         } else if (snap[key] !== undefined) {
            item[key] = snap[key];
         } else {
            // the fixture gave this item no value — fabricate one so "show" shows
            // something on every item
            item[key] = bidaDemoChromePlaceholders[key];
         }
      });
   });
}

// ---------------------------------------------------------------------------
// demo state simulation (harness-only): force ALL items into the error or the
// no-data state so the engine's clear-then-show error paths can be exercised
// visually. Same pattern as the chrome toggle above: the navbar buttons flip the
// fixture state and then trigger the region refresh — the engine re-derives everything
// from the (mutated) payload:
// - "error"  → every itemType becomes unknown → the engine's default branch
//   shows the error message on all items (the real default-case path)
// - "noData" → itemData is removed → items that need data show the no-data
//   message; clock/calendar/note render their valid empty states by design
//   (the engine's no-data branch exempts those three types)
// The async chart item takes its effective itemType/itemData from the async
// payload (the engine merges payload OVER fixture — payload wins), so asyncData
// is mutated alongside the fixture. dataAsync.js loads AFTER data.js, so that
// snapshot is lazy (taken on the first toggle click, when the binding exists).
// ---------------------------------------------------------------------------
const bidaDemoStates = { error: false, nodata: false };
const bidaDemoStateFixture = {};
const bidaDemoAsyncSnapshot = { done: false, itemType: undefined, itemData: undefined };
// snapshot the fixture's original itemType + itemData at load — before any
// refresh/jitter mutates the items — so toggling off restores what the fixture
// provided (same idea as the chrome snapshot above)
if (data && Array.isArray(data.items)) {
   data.items.forEach((item, idx) => {
      if (!item) {
         return;
      }
      const snapKey = (item.itemID || "item") + "#" + idx;
      bidaDemoStateFixture[snapKey] = {
         itemType: item.itemType,
         hasItemData: Object.prototype.hasOwnProperty.call(item, "itemData"),
         itemData: item.itemData
      };
   });
}
function toggleDemoItemState(pMode) {
   if (pMode !== "error" && pMode !== "nodata") {
      return;
   }
   bidaDemoStates[pMode] = !bidaDemoStates[pMode];
   // lazy asyncData snapshot — dataAsync.js loads after data.js, so the binding
   // does not exist yet at this file's top level; by the first toggle click it does
   if (!bidaDemoAsyncSnapshot.done && typeof asyncData !== "undefined") {
      bidaDemoAsyncSnapshot.done = true;
      bidaDemoAsyncSnapshot.itemType = asyncData.itemType;
      bidaDemoAsyncSnapshot.itemData = asyncData.itemData;
   }
   if (!data || !Array.isArray(data.items)) {
      return;
   }
   data.items.forEach((item, idx) => {
      if (!item) {
         return;
      }
      const snap = bidaDemoStateFixture[(item.itemID || "item") + "#" + idx] || {};
      if (pMode === "error") {
         if (bidaDemoStates.error) {
            item.itemType = "demoError";
         } else if (snap.itemType !== undefined) {
            item.itemType = snap.itemType;
         } else {
            delete item.itemType;
         }
      } else if (bidaDemoStates.nodata) {
         delete item.itemData;
      } else if (snap.hasItemData) {
         item.itemData = snap.itemData;
      }
   });
   // async chart: its effective itemType/itemData come from the async payload —
   // simulate there too so that item follows the mode like the others
   if (bidaDemoAsyncSnapshot.done && typeof asyncData !== "undefined") {
      if (pMode === "error") {
         asyncData.itemType = bidaDemoStates.error ? "demoError" : bidaDemoAsyncSnapshot.itemType;
      } else if (bidaDemoStates.nodata) {
         delete asyncData.itemData;
      } else if (bidaDemoAsyncSnapshot.itemData !== undefined) {
         asyncData.itemData = bidaDemoAsyncSnapshot.itemData;
      }
   }
}

// ---------------------------------------------------------------------------
// chart matrix dashboard (harness-only): ONE item per billboard 4.2 chart
// type — the full type matrix. The navbar "Chart matrix" button calls
// toggleDemoChartMatrix() and then triggers the region refresh — the engine
// re-derives the grid from the swapped payload (col divs are reused by index,
// surplus removed). The matrix items are generated lazily on the first switch
// and cached, so the value walk stays observable across switches.
// ---------------------------------------------------------------------------
const bidaDemoChartMatrix = { active: false, normalItems: data.items, matrixItems: null };
// matrix-bar demo — DATA-BORNE targets: every row carries a `target`
// (number) field (marked with a placeholder 0 that the derivation below
// replaces), the element draws one tick per x category (the number[]
// shape). The targets are DERIVED from the values (per-category maximum +
// gap — deriveTargetsAboveValues), so the ticks always sit above the bars;
// the engine/element resolve the FIRST row per category — the three series
// share the x categories and every row of a category carries the same
// target, so the ticks read identically whichever row wins
const generateBarTargetChartData = () => deriveTargetsAboveValues(generateValueChartData({ type: "bar", valueCount: 10 }).map((pRow) => Object.assign({}, pRow, { target: 0 }))),
// rotated-axis demo — rotateAxis swaps the axes (the y axis becomes x and
// vice versa: categories run vertically, values horizontally), TWO value
// axes: series 1 rides y, series 2 rides y2 (billboard 4.2 has no y3 —
// data-borne — the row's yAxis field)
generateRotatedAxisChartData = () => generateValueChartData({ type: "line", valueCount: 10, seriesNames: ["Series 1", "Series 2"] }).map((pRow) => (pRow.seriesID === "Series 2" ? Object.assign({}, pRow, { yAxis: "y2" }) : pRow)),
    generateChartMatrixItems = () => {
   // axis-chart items share the legend/x-axis config; arc types hide the x axis
   const axisConf = { legendShow: 1, legendPosition: "bottom", xShow: 1 };
   const item = (pID, pTitle, pIcon, pItemData, pItemConfig) => ({
      "itemID": pID,
      "itemType": "chart",
      "title": pTitle,
      "titleIcon": pIcon,
      "colSpan": 3,
      "height": getItemHeight(3),
      "itemConfig": pItemConfig || axisConf,
      "itemData": pItemData
   });
   return [
      // matrix-line demo — CONFIG-BORNE single-line target: the line value sits
      // above EVERY value the demo can produce (the generator makes 20..219, the
      // refresh jitter re-rolls the values to 0..100 — a fixed 250 stays above
      // both); yMax: 300 gives the axis headroom so the line + its label stay
      // inside the plot instead of clipping against the svg top edge
      item("matrix-line", "Line Chart", "fa-line-chart", generateValueChartData({ type: "line", valueCount: 10 }), { regions: [{ start: "Val 1", end: "Val 3", status: "warning", label: { text: "Warning" } }, { start: "Val 4", end: "Val 6", status: "danger", label: { text: "Danger" } }, { start: "Val 7", end: "Val 8", status: "info", label: { text: "Info" } }, { start: "Val 9", end: "Val 10", status: "success", label: { text: "Success" } }], target: 250, targetLabel: "Target", yMax: 300 }),
      item("matrix-spline", "Spline Chart", "fa-line-chart", generateValueChartData({ type: "spline", valueCount: 10 })),
      item("matrix-step", "Step Chart", "fa-line-chart", generateValueChartData({ type: "step", valueCount: 10 })),
      item("matrix-area", "Area Chart", "fa-area-chart", generateValueChartData({ type: "area", valueCount: 10 })),
      item("matrix-area-spline", "Area Spline Chart", "fa-area-chart", generateValueChartData({ type: "area-spline", valueCount: 10 })),
      item("matrix-area-step", "Area Step Chart", "fa-area-chart", generateValueChartData({ type: "area-step", valueCount: 10 })),
      item("matrix-bar", "Bar Chart", "fa-bar-chart", generateBarTargetChartData()),
      item("matrix-area-line-range", "Area Line Range", "fa-area-chart", generateRangeChartData("area-line-range")),
      item("matrix-area-spline-range", "Area Spline Range", "fa-area-chart", generateRangeChartData("area-spline-range")),
      item("matrix-area-step-range", "Area Step Range", "fa-area-chart", generateRangeChartData("area-step-range")),
      item("matrix-scatter", "Scatter Chart", "fa-dot-circle-o", generateScatterChartData()),
      item("matrix-bubble", "Bubble Chart", "fa-circle-o", generateBubbleChartData()),
      item("matrix-candlestick", "Candlestick Chart", "fa-caret-up", generateCandlestickChartData()),
      item("matrix-pie", "Pie Chart", "fa-pie-chart", generatePieChartData(), { legendShow: 1, legendPosition: "right", xShow: 0 }),
      item("matrix-donut", "Donut Chart", "fa-circle-thin", generateValueChartData({ type: "donut", groupID: "shared", linkTarget: "_blank" }), { legendShow: 1, legendPosition: "right", xShow: 0 }),
      item("matrix-gauge", "Gauge Chart", "fa-tachometer", generateGaugeChartData(), { legendShow: 0, xShow: 0 }),
      item("matrix-polar", "Polar Chart", "fa-compass", generatePolarChartData(), { legendShow: 1, legendPosition: "bottom", xShow: 0 }),
      item("matrix-radar", "Radar Chart", "fa-sitemap", generateRadarChartData(), { legendShow: 1, legendPosition: "bottom" }),
      item("matrix-funnel", "Funnel Chart", "fa-filter", generateFunnelChartData(), { legendShow: 1, legendPosition: "bottom", xShow: 0 }),
      item("matrix-treemap", "Treemap", "fa-th-large", generateTreemapChartData(), { legendShow: 0, xShow: 0 }),
      item("matrix-boxplot", "Boxplot Chart", "fa-bar-chart", generateBoxplotChartData(), axisConf),
      item("matrix-bullet", "Bullet Chart", "fa-tachometer", generateValueChartData({ type: "bullet", seriesNames: ["Revenue", "Profit", "Orders"], valueCount: 1, linkTarget: "_blank" }), axisConf),
      item("matrix-heatmap", "Heatmap (matrix)", "fa-th", generateHeatmapChartData(), { legendShow: 0, xShow: 1 }),
      item("matrix-sankey", "Sankey", "fa-random", generateSankeyChartData(), { legendShow: 0, xShow: 0 }),
       item("matrix-rotated", "Rotated Axes + y2", "fa-exchange", generateRotatedAxisChartData(), { rotateAxis: 1 })
   ];
};
function toggleDemoChartMatrix() {
   bidaDemoChartMatrix.active = !bidaDemoChartMatrix.active;
   if (bidaDemoChartMatrix.active) {
      if (!bidaDemoChartMatrix.matrixItems) {
         bidaDemoChartMatrix.matrixItems = generateChartMatrixItems();
      }
      data.items = bidaDemoChartMatrix.matrixItems;
   } else {
      data.items = bidaDemoChartMatrix.normalItems;
   }
}
