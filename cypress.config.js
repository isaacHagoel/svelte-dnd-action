import {defineConfig} from "cypress";

export default defineConfig({
    allowCypressEnv: false,
    e2e: {
        specPattern: "cypress/integration/**/*.spec.js",
        supportFile: "cypress/support/index.js"
    }
});
