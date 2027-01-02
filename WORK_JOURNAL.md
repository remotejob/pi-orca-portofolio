# Work Journal

A running log of what was done, why, and what comes next. Newest entries go first. For a summary of changes by release, see [CHANGELOG.md](CHANGELOG.md).

---

## 2027-01-02

### Done

- Added `2024–2026` DevOps (Monitoring) at MCN Telecom (Moscow) and `2020–2023` DevOps at OOO Delta / ООО «Дельта» (Izhevsk) to `portfolio.json`, `portfolio.ru.json`, and `frontend/public/bazukin_cv_ru.pdf` (`5f129bd`).
- Added a Clear / Очистить reset button to `MatchPanel` so visitors can abort a running vacancy check, clear text/results/errors, and refocus the input (`5f129bd`).
- Updated `X-Phone-Com Oy` dates from `1998–2009` to `2007–2009` across `portfolio.json`, `portfolio.ru.json`, and regenerated `frontend/public/bazukin_cv_ru.pdf` (still 1 page A4).
- Deployed and verified live on <https://bazukin.dev> (Worker version `d97eb74a-005a-4799-a73a-b4e351b23e52`), including `pdftotext` verification of the live CV PDF.

### Next

- [ ] Let the agent recommend a project when asked, then run the evals again.
- [ ] Add CI and browser tests.
- [ ] Set new roadmap dates.

---

## 2027-01-01

### Done

- Compared all documentation with the code and updated it: container lifecycle in the design document, missing files in the frontend README, and links to the architecture diagram.
- Updated site identity across portfolio data, agent prompt/tests, evals, MCP alias, and docs to `Алексей Базукин` / `Aleksey Bazukin`.
- Connected and documented the custom domain <https://bazukin.dev>.
- Recreated the 1-page Russian CV PDF at `frontend/public/bazukin_cv_ru.pdf` matching the original layout with the updated name and linked it from both portfolio files.
- Added bilingual contact pages (`/contact`, `/en/contact`) showing `bazyk932@gmail.com` and backed by `POST /api/contact` in the Worker using Cloudflare Email Service (`CONTACT_EMAIL` binding), with rate limiting, same-origin check, validation, honeypot field, and unit tests.
- Updated the contact URL printed inside `frontend/public/bazukin_cv_ru.pdf` from `mazurov.net/contact` to `bazukin.dev/contact` (keeping the original work history and skill years after briefly testing a younger timeline).
- Deployed and verified live on <https://bazukin.dev> (Worker version `23aa61ff-a6c1-417d-8372-d8d749282501`).

### Next

- [ ] Let the agent recommend a project when asked, then run the evals again.
- [ ] Add CI and browser tests.
- [ ] Set new roadmap dates.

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

### Later the same day: site built and deployed

**Done**

- Built the page, the Worker and the AI demo, and restructured the Go API.
- Replaced the sample data with five real projects, taken from the texts and fact sheets of the `orca-orchestration` repository.
- Deployed to <https://portafolio-pi.alexitalialainen.workers.dev> with the `cf` CLI.

**Verified on the live site**

- The page, the API, an unknown address (404) and the AI demo, including a click-through in a mobile-sized browser.
- First API request 5.5 s, including container start; later ones about 0.1 s.
- No horizontal overflow from 320 to 1440 px. The project, contact and CV links answer.
- In local tests the demo refused an off-topic request, did not invent an employer, and the visitor limit returned 429.

**Decisions**

- One Worker instead of Pages plus a separate API: one address, no CORS, one deployment.
- Workers AI instead of OpenAI: no key to manage.
- A limit of 150 model calls a day, so a public demo cannot run up a bill.
- The look follows bazukin.dev, as the design document asked, with its own colours and typeface.
- Pages stay `noindex` until the owner approves the texts.

**Problems found**

- The Workers AI binding fails in development unless it is marked as remote.
- Vitest started container builds through the Cloudflare plugin, so it has its own configuration file.
- `npm audit` reports a high severity issue in `ws`, used by the Cloudflare development tools. It is not part of the deployed site, and no compatible fix exists yet.
- The Ensemble plugin for Orca could not be activated: the Orca runtime on this machine has no plugin service.

### Later the same day: Russian and English

**Done**

- Added a portrait to the first section (PR #3).
- Made the site bilingual, with Russian as the default. Two Claude workers in Orca wrote the content and the frontend in parallel.

**Decisions**

- The Russian page uses «Алексей Базукин» and the English page "Aleksey Bazukin".
- No redirect by browser language.
- The API stays in English; the page translates its errors.

### Later the same day: an agent instead of a demo

**Done**

- Replaced the AI demo with an agent that shows and cites its lookups, and added a vacancy check, an MCP server and evals.

**Verified**

- Evals against the real model: 22 of 24 in the first complete run, 24 of 24 after the fix.
- A conversation with a follow-up, a citation and a vacancy check in Chromium, in both languages. No horizontal overflow from 320 to 1280 px.

**Decisions**

- Two model calls per question. With one call that could both look up and answer, the model skipped the lookups and invented facts with false citations.
- The backend checks the evidence in a vacancy report. Without that, the model matched "English C1" to the C language.
- The daily limit stays at 150 model calls, which is now about 75 questions.

**Problems found**

- The model ignores tools in a streamed request, so the planning call is not streamed.
- Asked in Russian which project suits MLOps, the agent avoided a recommendation. The prompt was not changed, because the daily limit left no room for another complete eval run.

### Later the same day: architecture diagram

**Done**

- Drew the architecture from the code and configuration, and added it to the README (`5ef62c6`).

**Decisions**

- The HTML file is the source, and the light and dark images are rendered from it.
- The project endpoints, the health check and small libraries are not drawn, to keep the diagram readable.

### Next

- [x] Allow search indexing, at the owner's request.

Open items moved to 2027-01-01.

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
