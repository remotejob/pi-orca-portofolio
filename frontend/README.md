# Portafolio‑PI Frontend

One static page built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and shadcn/ui style components.

| Path | Contents |
|------|----------|
| `app/` | Page, layout, 404 page and design tokens (`globals.css`) |
| `components/` | `AskPanel` (AI demo) and `Stop` (page section) |
| `components/ui/` | Button and textarea |
| `lib/portfolio.ts` | Reads `backend/internal/portfolio/portfolio.json` at build time |
| `public/_headers` | Security and cache headers applied by Cloudflare |

## Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server for the page alone |
| `npm run build` | Static export to `out/` |
| `npm run typecheck` | Type check |

To work on the AI demo, run `npm run dev` in the repository root instead: it serves the page and the API on one address.

## Search engines

Pages are marked `noindex`. To allow indexing, set `robots.index` to `true` in `app/layout.tsx`.
