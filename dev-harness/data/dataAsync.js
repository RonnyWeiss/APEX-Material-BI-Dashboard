// Generate area-spline chart series — 4 series x 30 values with random magnitudes
const generateAreaChartData = () => {
   const arr = [];
   for (let v = 1; v <= 30; v++) {
      for (let k = 4; k >= 1; k--) {
         const s = 45 + k,
             y = 500 + Math.floor(Math.random() * 4000);

         arr.push({
            "seriesID":"Series " + s,
            "groupID":1,
            "label":"Series " + s,
            "yAxis":"y",
            "tooltip":"<b>Series " + s + "</b> - <b>X</b>: Val " + v + "  <b>Y</b>: " + y,
            "type":"area-spline",
            "link":"https://linktr.ee/ronny.weiss",
            "color":null,
            "x":"Values " + v,
            "y":y
         });
      }
   }
   return arr;
}

const asyncData = {
   "title":"Area-spline chart loaded sync, zoom type drag and custom Tooltips",
   "itemType":"chart",
   "colSpan":4,
   "height":400,
   "itemConfig":{
      "gridX":1,
      "gridY":1,
      "legendShow":1,
      "legendPosition":"bottom",
      "rotateAxis":null,
      "showDataPoints":1,
      "xTickCutAfter":30,
      "xTickMaxNumber":15,
      "tooltipShow":1,
      "tooltipGrouped":1,
      "xLabel":"X Axis",
      "xType":"category",
      "yLabel":"Y Axis",
      "yMax":null,
      "yMin":null,
      "y2Label":"Y2 Axis",
      "y2Max":null,
      "y2Min":null,
      "zoomEnabled":1,
      "zoomType":"drag"
   },
   "itemData": generateAreaChartData(),
};
