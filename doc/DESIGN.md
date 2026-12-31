# Design Document – Portafolio‑PI

*Version: 1.2*
*Created: 2024‑11‑01*
*Last updated: 2026‑12‑31*
*Author: Aleksander Mazurov*

This document separates what is **implemented** from what is **planned**.

---

## 1. Overview

Portafolio‑PI is a simple web portfolio showcasing AI engineering, DevOps and Go backend development. It has three parts:

1. **Frontend:** a Next.js and TypeScript site styled with shadcn/ui and Tailwind CSS. *Planned; only the project configuration exists.*
2. **Backend API:** a Go service exposing JSON endpoints, packaged as a Docker image. *Implemented with sample data.*
3. **Deployment:** Cloudflare Pages for the frontend and Cloudflare Containers for the backend, run manually. *In progress.*

---

## 2. Target architecture

```text
+-----------+   HTTPS   +----------------------------+
|  Browser  | --------> | Cloudflare Pages           |
|           |           | Next.js static export      |
|           |           +----------------------------+
|           |
|           |   JSON    +----------------------------+       +---------------+
|           | --------> | Cloudflare Containers      | ----> | AI provider   |
+-----------+           | Go API                     |       | (planned)     |
                        +----------------------------+       +---------------+
```

The browser loads the static site and calls the API directly, so the API needs CORS support. The visual direction is a clean, single‑page landing layout inspired by https://bazukin.dev.

---

## 3. Components

| Component | Technology | Implemented | Planned |
|-----------|------------|-------------|---------|
| **Frontend** | Next.js 13.5, TypeScript | Package manifest and Next.js configuration | Pages, Tailwind CSS, shadcn/ui components, API client, SEO metadata |
| **Backend** | Go 1.23, `net/http` | Both endpoints, configurable port | Real project data, input limits, CORS, tests |
| **AI demo** | External API, e.g. OpenAI | Stub that echoes the prompt | Server‑side provider call |
| **Packaging** | Docker multi‑stage build | Backend image | Frontend build output for Pages |
| **Deployment** | `deploy/deploy.zsh` | Image build and push steps | Working end‑to‑end release |

---

## 4. Directory structure

```text
pi-orca-portofolio/
├── README.md
├── backend/
│   ├── cmd/server/main.go    # Entry point, handlers and sample data
│   ├── Dockerfile
│   ├── README.md
│   └── go.mod
├── deploy/
│   ├── README.md
│   └── deploy.zsh
├── doc/
│   ├── DESIGN.md
│   └── PRODUCT.md
└── frontend/
    ├── README.md
    ├── next.config.js
    └── package.json
```

As the backend grows, handlers, models and services are expected to move into `backend/internal/`.

---

## 5. API specification

Responses are JSON unless noted. Handlers currently accept any HTTP method; clients should use the methods below.

### 5.1 `GET /api/projects`

Returns `200 OK` with an array of projects:

```json
[
  {
    "id": "ai-chatbot",
    "title": "AI Chatbot Demo",
    "description": "A small GPT‑style chatbot using OpenAI",
    "tags": ["go", "openai", "nextjs"],
    "url": "https://github.com/yourname/ai-chatbot"
  }
]
```

This entry is sample data, and its URL is a placeholder.

### 5.2 `POST /api/ai-demo`

Request:

```json
{ "prompt": "Hello" }
```

| Status | Body | When |
|--------|------|------|
| `200 OK` | `{"response": "AI response to: Hello"}` | The body is valid JSON |
| `400 Bad Request` | `bad request` (plain text) | The body is missing or cannot be decoded |

**Planned:** send the prompt to an AI provider with a key held only on the server.

---

## 6. Development and deployment

Instructions live next to the code they describe:

- [Backend](../backend/README.md)
- [Frontend](../frontend/README.md)
- [Deployment](../deploy/README.md)

---

## 7. Security and privacy

None of these controls is implemented yet. All except the last should be in place before the AI endpoint calls a paid provider.

| Area | Requirement |
|------|-------------|
| **API keys** | Supply `OPENAI_API_KEY` through the environment or a secret store; never commit it or expose it to the frontend |
| **CORS** | Allow only the production site origin, plus localhost in development |
| **Rate limiting** | Limit requests per IP on `/api/ai-demo` |
| **Input limits** | Cap request body and prompt size; reject unexpected methods |
| **Container** | Run as a non‑root user and pin the Alpine version |

The application does not store personal data. If prompts are later sent to a provider, the site should tell visitors.

---

## 8. Known gaps

- The frontend cannot be built: it has no pages, lockfile or Tailwind CSS dependency.
- `next.config.js` uses `output: 'standalone'`, but static hosting on Cloudflare Pages needs `output: 'export'`.
- `deploy.zsh` cannot complete until the frontend builds.
- There are no automated tests or CI.

---

## 9. Future enhancements

| Idea | Priority | Notes |
|------|----------|-------|
| SEO and structured data (JSON‑LD) | High | Improves discoverability |
| Project editing backed by a key‑value store (admin only) | Medium | Updates content without redeploying the backend |
| Multiple languages | Low | Reaches recruiters who do not read English |
| Résumé PDF generated from project data | Low | Keeps portfolio and résumé in sync |

---

## 10. References

- [Next.js documentation](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Docker build best practices](https://docs.docker.com/build/building/best-practices/)
- [Cloudflare Pages](https://developers.cloudflare.com/pages/)
- [Cloudflare Containers](https://developers.cloudflare.com/containers/)
- [OpenAI API reference](https://platform.openai.com/docs/api-reference)
