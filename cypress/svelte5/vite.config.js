// Builds the Svelte 5 pages that cypress/integration/attachments.spec.js visits.
// The library is taken from the build in dist/ (run `yarn build` first), so the specs cover what is published.
import {fileURLToPath} from "node:url";
import {defineConfig} from "vite";
import {svelte} from "@sveltejs/vite-plugin-svelte";

const fromRoot = path => fileURLToPath(new URL(`../../${path}`, import.meta.url));

export default defineConfig({
    root: fileURLToPath(new URL(".", import.meta.url)),
    base: "./",
    plugins: [
        svelte({
            // the library's zones are use: actions, which Svelte 5.62 deprecates in favour of attachments
            onwarn: (warning, handler) => warning.code !== "action_deprecated" && handler(warning)
        })
    ],
    resolve: {
        alias: [{find: /^svelte-dnd-action$/, replacement: fromRoot("dist/index.mjs")}]
    },
    build: {
        outDir: "dist",
        emptyOutDir: true,
        minify: false
    }
});
