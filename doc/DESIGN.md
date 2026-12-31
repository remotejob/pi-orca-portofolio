# Design Document – Portafolio‑PI

*Version: 2.1*
*Created: 2024‑11‑01*
*Last updated: 2026‑12‑31*
*Author: Aleksander Mazurov*

---

## 1. Overview

Portafolio‑PI is a one‑page portfolio with a live AI demo. It has three parts, deployed together as one Cloudflare Worker:

1. **Frontend:** a static Next.js page, in Russian at `/` and in English at `/en/`.
2. **Worker:** serves the page, protects the API and manages the container.
3. **Backend:** a Go API in a container.

---

## 2. Architecture

```text
browser ── pages ─────> Workers static assets
        └─ /api/* ────> Worker ──> ApiContainer (Durable Object) ──> Go API :8080
                          ^                                            │
                          └────── ModelGateway ── http://model.internal┘
                                       └──> Workers AI
```

| Decision | Reason |
|----------|--------|
| One Worker instead of Pages plus a separate API | One address, so no CORS, and one deployment |
| Static files bypass the Worker | The page stays up when the API does not |
| The container has no internet access | It can reach only the model gateway in the Worker |
| Workers AI instead of an external provider | No API key to store or leak |
| Content in `portfolio.json` and its Russian twin `portfolio.ru.json` | The pages, the API and the model use the same facts; a test compares the two files |
| A separate address for each language, no redirect | Every page can be linked and cached, and Russian stays the default |

### An AI demo request

1. The Worker checks the visitor's rate limit.
2. The Durable Object starts the container if needed and waits for `/healthz`.
3. The Go API validates the question, adds the instructions and facts, and calls `model.internal`.
4. The gateway counts the call against the daily limit and runs the model, `@cf/google/gemma-4-26b-a4b-it`.

---

## 3. Components

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 16 static export, React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| Worker | TypeScript, Durable Object with SQLite storage, rate limiting binding |
| Backend | Go 1.26, standard library, distroless image |
| Tooling | Cloudflare `cf` CLI, Vite, Vitest |

---

## 4. API

Responses are JSON, and project texts are in English. Errors have the form `{"error": "message"}`. The page shows its own message for each status, in the visitor's language. The model answers in the language of the question; a question with Cyrillic letters gets the Russian facts, any other the English ones.

| Endpoint | Result |
|----------|--------|
| `GET /api/projects` | All projects |
| `GET /api/projects/{id}` | One project, or 404 |
| `POST /api/ai-demo` | An answer to a question about the portfolio |

A project has `id`, `title`, `date`, `description`, `tags`, `results`, `limitations` and `url`.

### `POST /api/ai-demo`

```json
{ "prompt": "How much Kubernetes experience?" }
```

```json
{ "response": "Aleksander Mazurov has 5 years of experience with Kubernetes." }
```

| Status | When |
|--------|------|
| 400 | Invalid JSON, or a question that is not 1 to 500 characters |
| 405 | Wrong method |
| 429 | Visitor limit or daily limit reached |
| 502 | The model did not answer |
| 503 | The container is unavailable |

---

## 5. Security and privacy

| Area | Measure |
|------|---------|
| **Cost** | Per‑visitor and daily limits, short answers, one small container |
| **Input** | 4 KB body limit and 500 character limit |
| **Prompt injection** | The model has only public facts and no tools, so a successful attack yields text and nothing else |
| **Container** | Non‑root user, no shell, no internet access |
| **Browser** | Content Security Policy and other headers in `frontend/public/_headers` |
| **Personal data** | The application does not store questions or IP addresses. The page tells visitors that Workers AI processes their questions |

The Content Security Policy allows inline scripts, because the Next.js static export needs them.

---

## 6. Visual design

A single page in the manner of https://bazukin.dev: one line runs from the first screen to the contact section, with a marker at each part.

| Element | Choice |
|---------|--------|
| Typeface | Golos Text, self‑hosted; it covers Cyrillic and Latin |
| Ground | Deep blue `#1f2873` for the first and last screens, white between |
| Accent | Apricot `#ffb26b` for the line, primary buttons and underlines |
| Text | `#191c40`; secondary `#565b80` |
| Motion | The line grows once on load; off when the visitor prefers reduced motion |

The AI demo sits in the first screen, because it shows the work instead of describing it. Every project lists its limitations next to its results. Tokens are in `frontend/app/globals.css`.

---

## 7. Known gaps

- No CI: checks run in the deployment script.
- No automated browser tests.
- The CV is available only in Russian.

## 8. Future enhancements

| Idea | Priority |
|------|----------|
| Custom domain and structured data | High |
| CI with preview deployments | Medium |
| Privacy‑friendly visit statistics | Low |

---

## 9. References

- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
- [Cloudflare Containers](https://developers.cloudflare.com/containers/)
- [Workers AI](https://developers.cloudflare.com/workers-ai/)
- [Cloudflare CLI](https://developers.cloudflare.com/cf/)
- [shadcn/ui](https://ui.shadcn.com/)
