# Changelog

Notable changes to this project are recorded here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

No version has been tagged yet.

## [Unreleased]

First public deployment: 2026-12-31, <https://portafolio-pi.alexitalialainen.workers.dev> (now served on custom domain <https://bazukin.dev>).

### Added

- Agent that plans lookups, shows them, streams its answer and cites its sources. It understands follow-up questions.
- Vacancy check: paste a job description and get each requirement with evidence, or as a gap.
- MCP server at `/mcp` with five read-only tools.
- Evals: 24 questions with fixed rules, a script to run them, and the result on the page.
- `llms.txt` and structured data about the person.
- One-page site with a portrait, projects, experience, skills and contact links.
- Go API with `/api/projects`, `/api/projects/{id}`, `/api/agent` and `/api/match`.
- Cloudflare Worker that serves the site and runs the API container.
- Tests for the API and the Worker.
- `deploy/deploy.zsh`, which checks, builds and deploys everything with the `cf` CLI.
- Architecture diagram in `doc/`, in light and dark themes, shown in the README.
- Product and design documents, README files, `.gitignore`, this changelog and a work journal.
- Russian version of the site at `/`, which is the default. English is at `/en/`, with a language switch in the menu.
- Test that keeps the Russian and English content matched.
- Bilingual contact pages (`/contact`, `/en/contact`) displaying `bazyk932@gmail.com` and forwarding submissions via `POST /api/contact` and Cloudflare Email Service (`CONTACT_EMAIL` binding) with rate limiting, same-origin check, and a honeypot field.
- Recreated 1-page Russian CV PDF at `frontend/public/bazukin_cv_ru.pdf` served from `/bazukin_cv_ru.pdf`.
- Clear / Очистить reset button on the vacancy check form (`MatchPanel`) to abort active runs, clear text/results/errors, and refocus the textarea for a new test.
- Added `2024–2026` DevOps (Monitoring) at MCN Telecom (Moscow) and `2020–2023` DevOps at OOO Delta / ООО «Дельта» (Izhevsk) to the experience list and CV PDF.

### Changed

- Updated `X-Phone-Com Oy` work history dates from `1998–2009` to `2007–2009` across portfolio data and the hosted CV PDF.
- Custom domain configured at `https://bazukin.dev` across site metadata, portfolio content, evals, and documentation.
- Site identity and documentation updated to Aleksey Bazukin / Алексей Базукин (including MCP alias `bazukin` and agent Russian declension rules).
- Search engines may now index both language pages.
- The English page moved from `/` to `/en/`.
- The typeface is Golos Text, because Familjen Grotesk has no Cyrillic.
- Hosting is one Worker with static assets and a container, instead of Cloudflare Pages plus a separate API.
- Next.js upgraded from 13.5 to 16, and React from 18 to 19.
- The backend image runs as a non-root user on a distroless base.
- API errors are JSON.

### Fixed

- Updated the contact URL printed inside `frontend/public/bazukin_cv_ru.pdf` from `mazurov.net/contact` to `bazukin.dev/contact`.
- The model answers Russian questions from the Russian texts, so project titles match the page.
- An AI answer with a link no longer makes the page scroll sideways on phones.

### Removed

- `/api/ai-demo`, replaced by `/api/agent`.
- Placeholder project data and the stubbed AI answer.
- Obsolete GitHub Actions and Vercel configuration from the design document.
