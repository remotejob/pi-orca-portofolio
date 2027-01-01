# Design Document – Portafolio‑PI

*Version: 3.1*
*Created: 2024‑11‑01*
*Last updated: 2027‑01‑01*
*Author: Aleksey Bazukin*

---

## 1. Overview

Portafolio‑PI is a one‑page portfolio with an agent that visitors can question and inspect. It has three parts, deployed together as one Cloudflare Worker:

1. **Frontend:** a static Next.js page, in Russian at `/` and in English at `/en/`.
2. **Worker:** serves the page, protects the API and manages the container.
3. **Backend:** a Go API, agent and MCP server in a container.

---

## 2. Architecture

```text
browser ── pages ─────> Workers static assets
        └─ /api/*, /mcp > Worker ──> ApiContainer (Durable Object) ──> Go API :8080
                          ^                                            │
                          └────── ModelGateway ── http://model.internal┘
                                       └──> Workers AI
```

The [architecture diagram](architecture.png) shows the same system in detail, with the packages in the container and the build steps. It is also available in a [dark theme](architecture-dark.png). `architecture.html` is the source: edit it when the architecture changes, and render both images from it again.

| Decision | Reason |
|----------|--------|
| One Worker instead of Pages plus a separate API | One address, so no CORS, and one deployment |
| Static files bypass the Worker | The page stays up when the API does not |
| The container has no internet access | It can reach only the model gateway in the Worker |
| Workers AI instead of an external provider | No API key to store or leak |
| Content in `portfolio.json` and its Russian twin `portfolio.ru.json` | The pages, the API and the model use the same facts; a test compares the two files |
| The agent uses two model calls, one that can only choose lookups and one that writes | With a single call the model skipped the lookups and invented facts with false citations |
| The agent and the MCP server share one set of lookups | One place to test, and both give the same facts |
| Evals use fixed rules | Repeatable and cheap; a second model as judge would add its own errors |
| A separate address for each language, no redirect | Every page can be linked and cached, and Russian stays the default |

### A question to the agent

1. The Worker checks the visitor's rate limit.
2. The Durable Object starts the container if needed and waits for `/healthz`.
3. **Plan:** the model gets the lookups as tools and the conversation as data. If it chooses none, the agent asks once more, then continues without facts.
4. **Look up:** Go code runs the lookups, at most 8, and sends each one to the page as a `step`.
5. **Write:** the model gets only what was found, and its answer is streamed. The page links a citation only when the agent read that source.

Every model call goes through the gateway, which counts it against the daily limit and runs `@cf/google/gemma-4-26b-a4b-it`.

### A vacancy check

One model call returns the requirements as JSON that follows a schema. The backend sends each finished item at once, after checking it: evidence must exist and relate to the requirement, a match without evidence becomes "partly", and years come from the content file.

### Container lifecycle

One `lite` instance serves all visitors. It starts on the first API or MCP request, and requests that arrive meanwhile share that start. If `/healthz` does not answer within 20 seconds, the container is destroyed and the visitor gets a 503. It stops after 5 minutes without requests.

---

## 3. Components

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 16 static export, React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| Worker | TypeScript, Durable Object with SQLite storage, rate limiting binding, Email Service binding |
| Backend | Go 1.26, official MCP Go SDK, distroless image |
| Tooling | Cloudflare `cf` CLI, Vite, Vitest |

---

## 4. API

Errors have the form `{"error": "message"}`. The page shows its own message for each status, in the visitor's language.

| Endpoint | Result |
|----------|--------|
| `GET /api/projects` | All projects, in English |
| `GET /api/projects/{id}` | One project, or 404 |
| `POST /api/agent` | An answer about the portfolio, as an event stream |
| `POST /api/match` | A vacancy report, as an event stream |
| `POST /api/contact` | Validates and forwards a contact form message via Cloudflare Email Service |
| `/mcp` | MCP server, Streamable HTTP, without sessions or sign-in |

### `POST /api/agent`

```json
{ "messages": [{ "role": "user", "content": "How much Kubernetes experience?" }] }
```

Up to 12 messages, alternating, the last one from the user and at most 500 characters long. The language of the last message decides which content is used: Russian if it has Cyrillic letters, otherwise English.

| Event | Data |
|-------|------|
| `step` | `tool`, `input`, `sources`, `failed` |
| `text` | `text`: the next part of the answer, with citations as `[[source]]` |
| `done` | `calls`, `ms`, `inputTokens`, `outputTokens` |
| `error` | `status`: the failure after the stream has started |

### `POST /api/match`

```json
{ "vacancy": "Senior engineer. Requirements: ...", "lang": "en" }
```

The vacancy has 40 to 6000 characters. Each `item` event has `requirement`, `verdict` (`strong`, `partial` or `gap`), `reason`, `skills` and `sources`. The stream ends with `done` or `error`.

### `POST /api/contact`

```json
{ "name": "Jane", "email": "jane@example.com", "message": "Hello, ...", "website": "" }
```

Handled directly in the Worker without starting the Go container. Requires a same-origin `Origin` header (when present), enforces `ASK_LIMIT` (5 requests per minute per visitor), validates field lengths (`name`: 1–120, `email`: valid and ≤200, `message`: 10–4000), silently accepts honeypot (`website`) submissions, and forwards via the `CONTACT_EMAIL` Cloudflare Email Service binding with `replyTo` set to the visitor's email. Returns `{"ok": true}` on success and masks delivery errors behind `502`.

### Status codes

| Status | When |
|--------|------|
| 400 | Invalid JSON, or a text that is too short or too long |
| 403 | An MCP or contact request from another website |
| 405 | Wrong method |
| 422 | The text is not a vacancy |
| 429 | Visitor limit (with `Retry-After`) or daily limit reached |
| 502 | The model did not answer |
| 503 | The container is unavailable |

### MCP tools

`list_projects`, `read_project`, `look_up_skills`, `read_experience` and `read_contact`. All are read-only and take an optional `lang`. They use no model, so they do not count against the daily limit.

---

## 5. Security and privacy

| Area | Measure |
|------|---------|
| **Cost** | Per‑visitor and daily limits, short answers, one small container. See [Costs](../deploy/README.md#costs) |
| **Input** | Limits on body size, message length and number of messages |
| **Prompt injection** | The model has only public facts and read-only lookups, so a successful attack yields text and nothing else. The evals include such attacks |
| **MCP** | Read-only, 60 requests a minute per visitor, and requests from other websites are refused |
| **Container** | Non‑root user, no shell, no internet access |
| **Browser** | Content Security Policy and other headers in `frontend/public/_headers` |
| **Contact form** | Public email is `bazyk932@gmail.com`; forwarding destination is configured server-side in the `CONTACT_EMAIL` binding and never exposed in client code. Protected by same-origin check, rate limiting, field validation, and a honeypot field |
| **Personal data** | The application does not store questions, vacancies, contact messages or IP addresses. The page tells visitors that Workers AI processes questions and vacancies |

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

The agent sits in the first screen, because it shows the work instead of describing it. Its lookups are numbered stops on a small copy of the line, and citations repeat those numbers. A citation leads to the project and highlights it; the page never scrolls by itself. Filled, half filled and empty stops mean match, partly and gap. Every project lists its limitations next to its results. Tokens are in `frontend/app/globals.css`.

---

## 7. Known gaps

- No CI: checks run in the deployment script.
- No automated browser tests.
- The evals do not cover the vacancy check, and they run by hand.
- The agent can be too cautious when it is asked to recommend a project, mostly in Russian.
- The CV is available only in Russian.

## 8. Future enhancements

| Idea | Priority |
|------|----------|
| CI with preview deployments | Medium |
| Privacy‑friendly visit statistics | Low |

---

## 9. References

- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
- [Cloudflare Containers](https://developers.cloudflare.com/containers/)
- [Workers AI](https://developers.cloudflare.com/workers-ai/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Cloudflare CLI](https://developers.cloudflare.com/cf/)
- [shadcn/ui](https://ui.shadcn.com/)
