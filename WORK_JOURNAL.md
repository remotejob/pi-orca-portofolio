# Work Journal

A running log of what was done, why, and what comes next. Newest entries go first. For a summary of changes by release, see [CHANGELOG.md](CHANGELOG.md).

---

## 2026-12-31

### Done

- Created the repository with an initial README.
- Scaffolded the Go API, the Next.js configuration, and the product and design documents (`91b1dfe`).
- Added the backend Dockerfile and a draft deployment script (`a1478ed`).
- Rewrote the documentation to match the code (`a1478ed`).
- Added `.gitignore`, `CHANGELOG.md` and this journal.

### Verified

- The backend image builds, and both endpoints respond from the container.
- `deploy.zsh` passes a syntax check. It has not been run.

### Decisions

- Documentation separates implemented work from planned work.
- Deployment stays manual for now, targeting Cloudflare Pages for the frontend and Cloudflare Containers for the backend.

### Problems found

- An indented heredoc terminator stopped `deploy.zsh` from parsing. Fixed.
- The frontend cannot build: it has no pages, lockfile or Tailwind CSS dependency.
- The deployment script stops at the frontend build, before pushing the backend image.
- `next.config.js` uses `standalone` output, but Cloudflare Pages needs a static export.

### Next

- [ ] Add the first frontend pages, Tailwind CSS and a lockfile.
- [ ] Switch the frontend to static export.
- [ ] Replace the sample project data and placeholder link.
- [ ] Add CORS, input limits and tests to the API.
- [ ] Connect the AI demo to a provider, with rate limiting.
- [ ] Complete a first deployment.
- [ ] Set new roadmap dates.

---

## Entry template

```markdown
## YYYY-MM-DD

### Done
### Verified
### Decisions
### Problems found
### Next
```
