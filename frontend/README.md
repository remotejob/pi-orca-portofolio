# Portafolio‑PI Frontend

Next.js 13.5 and TypeScript project for the portfolio site.

> **Status:** configuration only. There is no `app/` directory yet, so `npm run dev` and `npm run build` will not work until the first page is added.

## Stack

- **Next.js 13.5.6** with React 18.2, intended for the App Router
- **TypeScript 5.2**
- **shadcn/ui**: supporting packages are declared, but no components have been generated

## Remaining setup

1. Run `npm install` and commit `package-lock.json`, which `npm ci` needs.
2. Add `app/layout.tsx` and `app/page.tsx`.
3. Install and configure Tailwind CSS, which is not yet in `package.json`.
4. Initialise shadcn/ui and generate the components.
5. For Cloudflare Pages, change `output` in `next.config.js` from `standalone` to `export`. See [deploy/README.md](../deploy/README.md).

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server at http://localhost:3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Backend URL

The planned convention is `NEXT_PUBLIC_API_URL`, for example `http://localhost:8080` during development. No code reads it yet, and browser calls to a different origin also need CORS support in the backend.
