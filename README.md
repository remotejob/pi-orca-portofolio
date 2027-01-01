# pi-orca-portofolio

Source for **Portafolio‑PI**, the portfolio site of Aleksey Bazukin, AI and DevOps engineer. The site is in Russian at `/` and in English at `/en/`. It is a static Next.js site and a Go API in a container, served together by one Cloudflare Worker.

**Live:** <https://bazukin.dev>

```text
browser ── pages ─────> Workers static assets (Next.js export)
        └─ /api/*, /mcp > Worker ──> Durable Object ──> Go container :8080
                          ^                               │
                          └── model.internal (Workers AI) ┘
```

[![Architecture: clients, the Cloudflare Worker, the Go container, and the build and deployment steps](doc/architecture.png)](doc/architecture.png)

What the site does:

- **Agent:** visitors ask about the work. The agent chooses what to look up, shows each lookup, and cites it in the answer.
- **Vacancy check:** paste a job description and see each requirement with evidence, or as a gap.
- **MCP server:** other AI assistants can use the same lookups at `/mcp`.
- **Contact & CV:** bilingual contact form (`/contact`, `/en/contact`) forwarding via Cloudflare Email Service (`POST /api/contact`), and a hosted Russian CV at `/bazukin_cv_ru.pdf`.
- **Evals:** 24 questions with fixed rules test the agent. The page shows the latest saved result.

## Repository layout

| Path | Contents |
|------|----------|
| `frontend/` | Next.js site (App Router, Tailwind CSS, shadcn/ui) |
| `backend/` | Go API, Dockerfile and the site's content, `internal/portfolio/portfolio.ru.json` and `portfolio.json` |
| `worker/` | Worker: routing, rate limit, container lifecycle, model gateway |
| `evals/` | Test questions for the agent, the script that runs them, and the latest result |
| `deploy/` | Deployment script |
| `doc/` | Product and design documents, architecture diagram |
| `cloudflare.config.ts` | Worker, container and binding configuration |

## Run locally

Requires Node.js 22.19 or later and Docker, running. Go 1.26 or later is needed for the backend tests.

```bash
npm ci
npx cf auth login   # the agent calls the real Workers AI, also in development
npm run dev
```

The command prints the local address. Restart it after changing `frontend/` or `backend/`.

## Check and deploy

```bash
npm run typecheck
npm test                       # Worker and Go tests
./deploy/deploy.zsh --dry-run  # all checks and the build; uploads nothing
./deploy/deploy.zsh            # deploys to Cloudflare
```

## Change the content

Edit both files in `backend/internal/portfolio/` and deploy:

- `portfolio.ru.json`: the Russian page, and the agent for questions in Russian.
- `portfolio.json`: the English page, the API, and the agent for all other questions.

A Go test fails when their structure, IDs, links or numbers differ. Buttons, headings and messages are in `frontend/lib/i18n.ts`. Run the [evals](evals/README.md) after changing facts or prompts.

## Documentation

- [Product overview](doc/PRODUCT.md)
- [Design](doc/DESIGN.md): architecture, API, security and visual design
- Architecture diagram: [light](doc/architecture.png), [dark](doc/architecture-dark.png), or [HTML](doc/architecture.html) to download and open in a browser
- [Backend](backend/README.md), [frontend](frontend/README.md), [deployment](deploy/README.md), [evals](evals/README.md)
- [Changelog](CHANGELOG.md) and [work journal](WORK_JOURNAL.md)
