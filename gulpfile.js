/*
npm install -g gulp-cli
npm install gulp --save-dev
npm install gulp-concat --save-dev
npm install gulp-uglifycss --save-dev
npm install gulp-terser --save-dev
*/

var gulp = require('gulp');
var concat = require('gulp-concat');
var terser = require('gulp-terser');
var uglifycss = require('gulp-uglifycss');

// The five concat tasks below return their gulp streams directly (NOT via
// async/await): gulp waits for a returned stream, but an async function
// resolves its promise with the stream still orphaned — gulp marks the task
// finished and the process exits before the (async) terser minification
// completes, silently leaving the bundles stale.

// Single-bundle strategy (26.12.17): ALL JavaScript ships as one file
// (bida.pkgd.min.js) — vendor libs first, engine sources last, in the fixed
// order below. The former per-library bundles (bida-ddd / bida-chart /
// bida-calendar) are gone: feature-gated loading made the main bundle's
// top-level `d3` references in chart/map/calendarHeatmap items a load-time
// ReferenceError on pages without a d3-dependent feature. One file kills the
// whole bug class (and the concat-order fragility) — the CSS was already one
// file. The order below is load-bearing: d3 before billboard (its UMD factory
// reads the d3 global), fullcalendar before the calendar item, engine last.
function concatjs() {
  return gulp.src([
    // vendor libs — order matters (see the note above)
    './node_modules/d3/dist/d3.min.js',
    './node_modules/topojson-client/dist/topojson-client.js',
    './node_modules/billboard.js/dist/billboard.js',
    './node_modules/fullcalendar/all/global.js',
    './node_modules/fullcalendar/locales-all/global.js',
    './node_modules/fullcalendar/themes/classic/global.js',
    './node_modules/pell/dist/pell.js',
    './node_modules/dompurify/dist/purify.js',
    // engine — script.js core, then base.js (RoWe.utils + base class) before
    // the items that extend it; drag.js (native Pointer-Events drag engine,
    // RoWe.bida.drag) follows base.js (same namespace contract)
    './js/script.js',
    './js/base.js',
    './js/drag.js',
    './js/items/clock.js',
    './js/items/card.js',
    './js/items/list.js',
    './js/items/badge.js',
    './js/items/html.js',
    './js/items/table.js',
    './js/items/chart.js',
    './js/items/calendar.js',
    './js/items/calendarHeatmap.js',
    './js/items/map.js',
    './js/items/note.js'
    ])
    .pipe(concat('bida.pkgd.min.js'))
    .pipe(terser())
    .pipe(gulp.dest('./build/'));
}

function concatcss() {
  return gulp.src([
    './node_modules/billboard.js/dist/theme/modern.css',
    './node_modules/pell/dist/pell.css',
    './node_modules/fullcalendar/skeleton.css',
    './node_modules/fullcalendar/themes/classic/palette.css',
    './node_modules/fullcalendar/themes/classic/theme.css',
    './css/items/*.css',
    './css/grid.css',
    './css/style.css'
  ])
    .pipe(concat({ path: 'bida.pkgd.min.css' }))
    .pipe(uglifycss({ "uglyComments": true }))
    .pipe(gulp.dest('./build/'));
}

// index.html is GENERATED from dev-harness/index-dev.html — the single hand-edited source.
// Rewrites the asset tags line by line:
//   vendor script tags (node_modules/*)                    → the single bida.pkgd.min.js tag
//   dashboard script tags (js/script.js, js/base.js, items) → dropped (the bundle covers them)
//   vendor + project css links                              → one bida.pkgd.min.css link
//   live refs (css/bridge.css, data/*, js/bridge.js)         → kept as plain relative refs;
//     the task mirrors those files into build/ (build/css/, build/data/, build/js/) so the
//     generated harness only references files in its own folder or below — sandboxed
//     previews and strict servers reject ../ refs out of the folder
//   everything else (CDN tags, inline init()/ajaxCall config) → copied 1:1
async function harness() {
  var fs = require('fs');
  var path = require('path');
  var src = fs.readFileSync('./dev-harness/index-dev.html', 'utf8');
  var outLines = [];
  var unexpected = [];
  var jsBundleEmitted = false;
  var cssBundleEmitted = false;
  function emitCssBundle() {
    if (!cssBundleEmitted) {
      outLines.push('    <link href="bida.pkgd.min.css" rel="stylesheet">');
      cssBundleEmitted = true;
    }
  }
  src.split(/\r?\n/).forEach(function (line) {
    var m = line.match(/\b(src|href)="([^"]+)"/);
    var url = m && m[2];
    // the harness lives in dev-harness/ — engine/vendor refs carry a ../ prefix
    // there; the matcher normalizes it away so the categories stay prefix-agnostic
    var plain = url ? url.replace(/^\.\.\//, "") : url;
    if (!url || url.indexOf('http') === 0) {
      outLines.push(line); // CDN refs, comments, content — 1:1
      return;
    }
    if (plain.indexOf('node_modules/') === 0) {
      if (/\.js$/.test(url)) {
        if (!jsBundleEmitted) {
          outLines.push('    <script src="bida.pkgd.min.js"></script>');
          jsBundleEmitted = true;
        }
      } else {
        emitCssBundle();
      }
      return; // vendor lib — the single bundle covers it
    }
    // live demo-host/fixture files stay plain relative refs — the task mirrors
    // them into build/ below, so the generated harness never escapes its own
    // folder (sandboxed previews and strict servers reject ../ refs)
    if (plain === 'css/bridge.css') {
      outLines.push(line);
      return;
    }
    if (plain.indexOf('css/') === 0) {
      emitCssBundle(); // project css — bundle covers it
      return;
    }
    if (plain.indexOf('js/') === 0) {
      if (plain === 'js/bridge.js') {
        outLines.push(line); // demo host bridge mirrored into build/js/
      }
      return; // dashboard sources — the bundle covers them
    }
    if (plain.indexOf('data/') === 0) {
      outLines.push(line); // demo fixtures mirrored into build/data/
      return;
    }
    unexpected.push(url); // unmapped local ref — fail loudly instead of shipping a broken harness
    outLines.push(line);
  });
  var out = outLines.join('\n');
  // assertions: every rewrite must have happened — drift fails the build
  var problems = unexpected.map(function (u) { return 'unmapped local reference: ' + u; });
  if (/(src|href)="node_modules\//.test(out)) problems.push('vendor reference left in output');
  if (/(src|href)="js\/(?!bridge\.js")/.test(out)) problems.push('dashboard script reference left in output');
  if (out.indexOf('"bida.pkgd.min.js"') === -1) problems.push('missing bundle tag');
  if (out.indexOf('"bida.pkgd.min.css"') === -1) problems.push('missing bundle css tag');
  if (out.indexOf('"css/bridge.css"') === -1) problems.push('missing css/bridge.css');
  if (out.indexOf('"data/data.js"') === -1) problems.push('missing data/data.js');
  if (out.indexOf('"js/bridge.js"') === -1) problems.push('missing js/bridge.js');
  // the generated harness must stay self-contained: no ref may escape build/
  if (/(src|href)="\.\.\//.test(out)) problems.push('reference escapes the build folder');
  if (problems.length) {
    throw new Error('harness generation failed:\n  ' + problems.join('\n  '));
  }
  fs.writeFileSync('./build/index.html', out);
  // mirror the live demo-host/fixture files into build/ so build/index.html only
  // references files in its own folder or below — refreshed on every concatall
  ['data/data.js', 'data/dataAsync.js', 'js/bridge.js', 'css/bridge.css'].forEach(function (f) {
    var dest = './build/' + f;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync('./dev-harness/' + f, dest);
  });
}

// A gulp stream is NOT thenable — `await stream` resolves immediately, so an
// async concatall would resolve its promise with the terser streams still
// orphaned (gulp marks the task finished and the process exits before the
// minification completes — the documented stale-bundle trap). Wrap each stream
// in a real promise that resolves on its 'end' event instead.
function streamDone(stream) {
  return new Promise(function (resolve, reject) {
    stream.on('end', resolve);
    stream.on('error', reject);
  });
}

async function concatall() {
  await Promise.all([
    streamDone(concatjs()),
    streamDone(concatcss())
  ]);
  await harness();
}

exports.concatjs = concatjs;
exports.concatcss = concatcss;
exports.harness = harness;
exports.concatall = concatall;
