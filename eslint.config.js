import js from "@eslint/js";
import globals from "globals";

// A dndzone can live in another window than the one that loaded the library (a same-origin iframe, a popup or an
// Electron window). Work for a zone uses the zone's own window and document, from getWindowOf in src/helpers/util.js or
// from an element's ownerDocument, rather than the loading window's globals.
const LOADING_WINDOW_GLOBALS = [
    "window",
    "document",
    "self",
    "globalThis",
    "top",
    "parent",
    "frames",
    "setTimeout",
    "clearTimeout",
    "setInterval",
    "clearInterval",
    "requestAnimationFrame",
    "cancelAnimationFrame",
    "getComputedStyle",
    "matchMedia",
    "innerWidth",
    "innerHeight",
    "scrollX",
    "scrollY",
    "pageXOffset",
    "pageYOffset",
    "Event",
    "CustomEvent",
    "MouseEvent",
    "KeyboardEvent",
    "FocusEvent",
    "TouchEvent"
];

export default [
    // Only the library's own code is linted
    {ignores: ["*", "!src"]},
    js.configs.recommended,
    {
        files: ["src/**/*.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: globals.browser
        },
        rules: {
            "no-restricted-globals": [
                "error",
                ...LOADING_WINDOW_GLOBALS.map(name => ({
                    name,
                    message: "This is the loading window's. Use the window or document of the element the work is for."
                }))
            ]
        }
    }
];
