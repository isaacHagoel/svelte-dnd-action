// Builds the library with Vite's library mode, which bundles with Rolldown.
import {readFileSync} from "node:fs";
import {defineConfig} from "vite";

export default defineConfig({
    // nothing to copy: the published files are the bundle and its typings
    publicDir: false,
    build: {
        lib: {
            entry: "src/index.js",
            formats: ["es"],
            fileName: () => "index.mjs"
        },
        outDir: "dist",
        emptyOutDir: true,
        // One ES module, not transpiled or minified: Svelte 5 itself needs a browser with ES2020+, and the app's bundler
        // minifies
        target: "esnext",
        minify: false
    },
    plugins: [
        {
            name: "typings",
            generateBundle() {
                this.emitFile({type: "asset", fileName: "index.d.ts", source: readFileSync("typings/index.d.ts", "utf8")});
            }
        }
    ]
});
