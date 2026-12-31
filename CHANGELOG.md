# Changelog

Notable changes to this project are recorded here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

No version has been tagged yet.

## [Unreleased]

First public deployment: 2026-12-31, <https://portafolio-pi.alexitalialainen.workers.dev>.

### Added

- One-page site with a portrait, projects, experience, skills and contact links.
- AI demo that answers questions about the work with Workers AI, with a limit per visitor and a daily limit.
- Go API with `/api/projects`, `/api/projects/{id}` and `/api/ai-demo`.
- Cloudflare Worker that serves the site and runs the API container.
- Tests for the API and the Worker.
- `deploy/deploy.zsh`, which checks, builds and deploys everything with the `cf` CLI.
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

- The AI demo answers Russian questions from the Russian texts, so project titles match the page.
- An AI answer with a link no longer makes the page scroll sideways on phones.

### Removed

- Placeholder project data and the stubbed AI answer.
- Obsolete GitHub Actions and Vercel configuration from the design document.
