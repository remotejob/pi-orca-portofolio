# Portafolio‑PI Frontend

One static page in two languages, Russian at `/` and English at `/en/`, built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and shadcn/ui style components.

| Path | Contents |
|------|----------|
| `app/(ru)/`, `app/en/` | Layout, home page, and contact page (`/contact`, `/en/contact`) for each language |
| `app/` | 404 page in both languages and design tokens (`globals.css`) |
| `components/` | `HomePage`, `ContactPage`, `Document` (outer HTML and metadata), `AgentPanel`, `MatchPanel` (vacancy check) and `Stop` (page section) |
| `components/ui/` | Button and textarea |
| `lib/i18n.ts` | Interface text in both languages; a missing translation is a type error |
| `lib/events.ts` | Reads the event streams of the API and chooses error messages |
| `lib/evals.ts` | Reads `evals/results.json` at build time |
| `app/llms.txt/` | Summary of the site for AI assistants |
| `lib/portfolio.ts` | Reads both content files in `backend/internal/portfolio/` at build time |
| `lib/site.ts` | Public address of the site |
| `lib/font.ts` | The Golos Text typeface, self-hosted |
| `lib/unbroken.tsx` | Keeps short tokens such as "2–3" on one line |
| `public/bazukin_cv_ru.pdf` | Hosted 1-page Russian CV PDF |
| `public/_headers` | Security and cache headers applied by Cloudflare |

## Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server for the page alone |
| `npm run build` | Static export to `out/` |
| `npm run typecheck` | Type check |

To work on the agent or the vacancy check, run `npm run dev` in the repository root instead: it serves the page and the API on one address.

The 404 page uses the experimental Next.js option `globalNotFound`, because each language has its own root layout. Check it when you upgrade Next.js.

## Search engines

Both language pages may be indexed; the 404 page is not. To hide the site, set `robots.index` to `false` in `components/document.tsx`.
