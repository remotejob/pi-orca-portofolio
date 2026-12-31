import { defineConfig } from "vitest/config";

// Separate from vite.config.ts, whose Cloudflare plugin builds the container image.
export default defineConfig({ test: { include: ["worker/test/**/*.test.ts"] } });
