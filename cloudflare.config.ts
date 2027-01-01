import { bindings, defineConfig, defineContainer, exports } from "cf/config";
import * as entrypoint from "./worker/src/index.ts" with { type: "cf-worker" };

const api = defineContainer({
  name: "portafolio-pi-api",
  schedulingPolicy: "durable-object",
  images: {
    base: { dockerfile: "./backend/Dockerfile", buildContext: "./backend" },
  },
});

export default defineConfig({
  worker: {
    name: "portafolio-pi",
    entrypoint,
    compatibilityDate: "2026-12-28",
    // Static files never run the Worker, so the site stays up without the API.
    assets: { runWorkerFirst: ["/api", "/api/*", "/mcp"], notFoundHandling: "404-page" },
    env: {
      ASSETS: bindings.assets(),
      AI: bindings.ai({ dev: { remote: true } }),
      ASK_LIMIT: bindings.rateLimit({ namespace: "7301", simple: { limit: 5, period: 60 } }),
      MCP_LIMIT: bindings.rateLimit({ namespace: "7302", simple: { limit: 60, period: 60 } }),
      CONTACT_EMAIL: bindings.sendEmail({ destinationAddress: "aleksander.mazurov@gmail.com" }),
    },
    exports: {
      ApiContainer: exports.durableObject({ storage: "sqlite", container: api }),
    },
  },
  containers: [api],
});
