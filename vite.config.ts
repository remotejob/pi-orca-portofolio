import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// Next.js writes the site to frontend/out. Vite only bundles the Worker and copies
// that directory into the static assets.
export default defineConfig({
  publicDir: "frontend/out",
  plugins: [cloudflare({ experimental: { headersAndRedirectsDevModeSupport: true } })],
  server: {
    watch: { ignored: ["**/frontend/**", "**/backend/**", "**/.git/**"] },
    // Without this the dev server also serves every file in the repository.
    fs: { allow: ["frontend/out"], deny: ["**/.*", "**/.*/**"] },
  },
});
