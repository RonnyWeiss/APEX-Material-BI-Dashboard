// ESLint flat config — tiered strictness:
// - shipped engine (js/script.js, js/base.js, js/drag.js, js/items/**): FULL strict per .agents/rules/js-coding-style.md
// - helpers/demo (dev-harness/data/**, dev-harness/js/bridge.js): bug-catcher rules only, style relaxed on purpose
// - build tooling (gulpfile.js, eslint.config.js): node env, style relaxed
// Run: npx eslint . (CI enforces --max-warnings 0)
const js = require("@eslint/js");
const globals = require("globals");

// browser + jQuery + the vendor libs the dashboard loads as plain scripts
const vendorGlobals = {
    ...globals.browser,
    ...globals.jquery,
    // vendor libs (node_modules, loaded via <script> before the dashboard)
    d3: "readonly",
    topojson: "readonly",
    bb: "readonly",
    FullCalendar: "readonly",
    DOMPurify: "readonly",
    pell: "readonly",
    // APEX host API (real apex global inside APEX, the bridge object in the demo harness)
    apex: "readonly",
    // foundation namespace created by js/base.js
    RoWe: "writable"
};

module.exports = [
    {
        ignores: [
            "node_modules/**",
            "build/**",
            "map/**",
            "demoApp/**",
            "region_type_plugin_apex_bi_dashboard_d3.sql",
            ".scratch-verify/**"
        ]
    },
    // bug-catcher baseline for ALL linted files (recommended: no-undef, no-const-assign,
    // no-dupe-keys, no-redeclare, no-unused-vars, ...)
    js.configs.recommended,
    {
        // ---- shipped engine: strict (style per .agents/rules/js-coding-style.md) ----
        files: ["js/script.js", "js/base.js", "js/drag.js", "js/items/**/*.js"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "script",
            globals: vendorGlobals
        },
        rules: {
            "no-unused-vars": ["error", { args: "after-used", argsIgnorePattern: "^_" }],
            "no-var": "error",
            "prefer-const": "error",
            "quotes": ["error", "double", { avoidEscape: true }],
            "semi": ["error", "always"],
            "eqeqeq": ["error", "smart"],
            "no-console": "error"
        }
    },
    {
        // ---- helpers/demo: bug rules stay, style rules off on purpose ----
        // data/*.js intentionally exports top-level globals to the HTML harnesses
        // (navbar handlers, jitter helpers, asyncData) — those are not "unused";
        // bridge.js mirrors the sibling repo's API surface with stub params.
        files: ["dev-harness/data/**/*.js", "dev-harness/js/bridge.js"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "script",
            globals: {
                ...vendorGlobals,
                // demo-host globals: ajaxCall + jsMessages (provided by the harness / APEX host)
                ajaxCall: "readonly",
                jsMessages: "readonly"
            }
        },
        rules: {
            "no-unused-vars": ["error", { vars: "local", args: "none" }],
            "no-var": "off",
            "prefer-const": "off",
            "quotes": "off",
            "semi": "off",
            "eqeqeq": "off",
            "no-console": "off"
        }
    },
    {
        // data.js consumes the cross-file global `asyncData` (declared by dataAsync.js);
        // dataAsync.js declares it itself, so it must NOT be listed as a global there
        // (no-redeclare would fire on the declaration)
        files: ["dev-harness/data/data.js"],
        languageOptions: { globals: { asyncData: "readonly" } }
    },
    {
        // ---- build tooling: node env, style relaxed ----
        files: ["gulpfile.js", "eslint.config.js"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "commonjs",
            globals: { ...globals.node }
        },
        rules: {
            "no-var": "off",
            "prefer-const": "off",
            "quotes": "off",
            "semi": "off",
            "no-console": "off"
        }
    }
];
