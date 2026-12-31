# Changelog

Notable changes to this project are recorded here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

No version has been released yet.

## [Unreleased]

### Added

- Go API with `/api/projects` (sample data) and `/api/ai-demo` (stub that echoes the prompt).
- Multi-stage Dockerfile for the backend.
- Next.js project configuration for the frontend; no pages yet.
- `deploy/deploy.zsh`, which builds images and pushes them to the Cloudflare registry. It cannot complete until the frontend builds.
- Product and design documents, plus README files for the project, backend, frontend and deployment.
- `.gitignore`, this changelog and a work journal.

### Changed

- Documentation now matches the code and marks unfinished work as planned.
- Expired roadmap dates replaced with statuses.

### Removed

- Obsolete GitHub Actions and Vercel configuration from the design document.
