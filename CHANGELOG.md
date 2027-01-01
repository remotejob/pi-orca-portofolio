# Changelog

Notable changes to this project are recorded here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

No version has been tagged yet.

## [Unreleased]

First public deployment: 2026-12-31, <https://portafolio-pi.alexitalialainen.workers.dev>.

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

### Changed

- Search engines may now index both language pages.
- The English page moved from `/` to `/en/`.
- The typeface is Golos Text, because Familjen Grotesk has no Cyrillic.
- Hosting is one Worker with static assets and a container, instead of Cloudflare Pages plus a separate API.
- Next.js upgraded from 13.5 to 16, and React from 18 to 19.
- The backend image runs as a non-root user on a distroless base.
- API errors are JSON.

### Fixed

- The model answers Russian questions from the Russian texts, so project titles match the page.
- An AI answer with a link no longer makes the page scroll sideways on phones.

### Removed

- `/api/ai-demo`, replaced by `/api/agent`.
- Placeholder project data and the stubbed AI answer.
- Obsolete GitHub Actions and Vercel configuration from the design document.
