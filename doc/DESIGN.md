# Design Document – Portafolio‑PI

*Version: 1.1*  
*Created: 2024‑11‑01*  
*Author: <Your Name>*

---

## 1. Overview
Portafolio‑PI is a **simple, protocol‑type web portfolio** that showcases my expertise in **AI engineering, DevOps, and Go backend development**. The application is a **full‑stack project** consisting of:

1. **Frontend** – A modern **Next.js (app router) + TypeScript** site styled with **shadcn/ui** (Tailwind CSS) to provide a clean, component‑driven UI.
2. **Backend API** – A **Go** service exposing JSON endpoints (e.g., `/api/projects`, `/api/ai-demo`). The service is packaged in a **Docker container** for consistent deployment.
3. **Deployment** – Frontend deployed to **Cloudflare Pages** (optimal for Next.js) and backend container deployed to a Docker‑compatible host (e.g., Fly.io, Railway, or Cloudflare Workers with Docker support) via a **GitHub Actions CI/CD** pipeline.

---

## 2. High‑Level Architecture
```
+----------------------+        +----------------------+        +-------------------+
|   Cloudflare Pages   | <----> |   Frontend (Next.js) | <----> |  Public URL (HTTPS) |
+----------------------+        +----------------------+        +-------------------+
                                                     |
                                                     v
                                            +----------------------+
                                            |  Docker Container    |
                                            |   (Go API)           |
                                            +----------------------+
                                                     |
                                                     v
                                           +-----------------------+
                                           | External Services     |
                                           | - OpenAI (AI demo)    |
                                           | - Any DB / KV store   |
                                           +-----------------------+
```

*The layout mimics the clean, landing‑page style of https://bazukin.dev, with a single‑page navigation and distinct project sections.*

---

## 3. Component Breakdown
| Component | Technology | Responsibilities |
|-----------|------------|------------------|
| **Frontend** | Next.js (app router) + TypeScript + shadcn/ui (Tailwind) | • Render project showcase with reusable UI components • SEO‑friendly routing and meta tags • Call backend API • Responsive, accessible design |
| **Backend** | Go (net/http or Fiber) **inside Docker** | • Expose `/api/projects`, `/api/ai-demo` endpoints • Serve static JSON or KV‑backed data • Containerised for reproducible builds • Minimal auth if needed |
| **AI Demo** | External API (OpenAI) | • Proxy request from frontend → OpenAI → return response |
| **Deployment Pipeline** | Manual deployment using cf pages CLI + Docker Buildx | • Lint & test both frontend and backend • Build Next.js for Vercel preview • Build and push Docker image for Go API • Deploy automatically on push |
| **Infrastructure** | Cloudflare Pages (frontend), Docker host (backend), optional KV/DB | • Edge CDN for static assets, isolated container for API |

---

## 4. Directory Structure
```
portafolio-pi/
│
├─ .github/                 # GitHub Actions workflows
│   └─ ci.yml
│
├─ frontend/                # Next.js app (app router) with shadcn/ui components
│   ├─ src/
│   │   ├─ app/            # App router pages (e.g., /page.tsx, /projects/page.tsx)
│   │   ├─ components/     # shadcn/ui based components
│   │   └─ lib/            # utilities, API client wrappers
│   ├─ public/               # Static assets (favicon, images)
│   ├─ next.config.js
│   └─ package.json
│
├─ backend/                 # Go service source (Dockerised)
│   ├─ cmd/
│   │   └─ server/          # main package (entrypoint for Docker)
│   ├─ internal/
│   │   ├─ handler/         # HTTP handlers
│   │   ├─ model/           # Data models (Project, AI request)
│   │   └─ service/         # Business logic, external calls
│   ├─ go.mod
│   ├─ go.sum
│   ├─ Dockerfile           # Build Go binary into a minimal container (scratch/alpine)
│   └─ .dockerignore
│
├─ doc/                     # Documentation (this folder)
│   ├─ PRODUCT.md
│   └─ DESIGN.md            # <-- current file
│
└─ README.md                # Repo overview, how to run locally
```

---

## 5. API Specification
### 5.1 `GET /api/projects`
- **Response:** `200 OK`
```json
[
  {
    "id": "ai-chatbot",
    "title": "AI Chatbot Demo",
    "description": "A small GPT‑style chatbot using OpenAI",
    "tags": ["go", "openai", "nextjs"],
    "url": "https://github.com/yourname/ai-chatbot"
  },
  // … additional project objects …
]
```

### 5.2 `POST /api/ai-demo`
- **Body:** `{ "prompt": "string" }`
- **Response:** `{ "response": "string" }`
- **Proxy:** Calls `https://api.openai.com/v1/completions` using a server‑side API key stored as a Docker secret / environment variable.

---

## 6. Manual Build & Deployment Process
### 6.1 Frontend Deployment (Cloudflare Pages)
```
# From the repo root
cf pages create --name portafolio-pi --source-config-repo-id <repo-id> --source-config-owner <owner> --source-type github

# After making changes, push and run:
cf pages deploy ./frontend
```

### 6.2 Backend Deployment (Cloudflare Containers)
```
# Build Docker image
cf containers build ./backend --tag <your-account>/<image-name>:latest --push

# Deploy the container (example using Workers URL)
cf workers deploy <script-name> --env production --script ./backend/cmd/server/main.go
```

*Use `cf containers push` to push the built image to Cloudflare’s registry and then configure a Worker or Services to run it.*
```yaml
name: CI
on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      # ----- Frontend (Next.js) -----
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: cd frontend && npm ci && npm run lint && npm run build
      # Deploy preview to Cloudflare Pages (optional)
      - name: Deploy to Cloudflare Pages (preview)
        uses: cloudflare/pages-action@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: ./frontend
          args: '--prod'

      # ----- Backend (Docker) -----
      - name: Set up QEMU
        uses: docker/setup-qemu-action@v2
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      - name: Log in to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: ./backend
          push: true
          tags: ${{ secrets.DOCKERHUB_USERNAME }}/portafolio-pi-backend:latest
```

### 6.2 Local Development
1. **Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev   # http://localhost:3000
   ```
2. **Backend**
   ```bash
   cd backend
   docker build -t portafolio-pi-backend .
   docker run -p 8080:8080 -e OPENAI_API_KEY=$OPENAI_API_KEY portafolio-pi-backend
   ```
   API will be reachable at `http://localhost:8080/api/...`.

   # Or run directly (without Docker) for quick testing
   go run ./cmd/server/main.go
   ```
1. **Frontend (Next.js)**
   ```bash
   cd frontend
   npm install
   npm run dev   # Starts Next.js dev server at http://localhost:3000
   ```
2. **Backend (Docker)**
   ```bash
   cd backend
   docker build -t portafolio-pi-backend .
   docker run -p 8080:8080 -e OPENAI_API_KEY=$OPENAI_API_KEY portafolio-pi-backend
   # API will be reachable at http://localhost:8080/api/…
   ```
3. **Cross‑origin** – In `frontend/.env.local` set `NEXT_PUBLIC_API_URL=http://localhost:8080` so the dev UI talks to the local backend.

---

## 7. Security & Privacy Considerations
- **API Keys** – Store `OPENAI_API_KEY` as an environment variable in the Docker container or Cloudflare Secrets.
- **CORS** – Configure appropriate origins in the Go server.
- **Rate Limiting** – Implement per‑IP limiting in Go.
- **Data** – No personal data collected.

- **API Keys** – Store `OPENAI_API_KEY` as an environment variable in the Docker container (or via Docker secret on the host).
- **CORS** – Backend should return `Access-Control-Allow-Origin: *` only for development; configure specific origin(s) for production.
- **Rate Limiting** – Implement a simple per‑IP counter in Go to protect the AI endpoint.
- **Data** – Project data is static; no personal user data is collected.

---

## 8. Future Enhancements
| Idea | Priority | Notes |
|------|----------|-------|
| Add KV‑backed project editing UI (admin only) | Medium | Allows updating portfolio without redeploying backend container. |
| Multi‑language support (i18n) | Low | Use Next.js i18n routing to reach non‑English recruiters. |
| Automated resume PDF generation from the same data source | Low | Keep portfolio and résumé in sync. |
| SEO & structured data (JSON‑LD) | High | Improves discoverability on search engines; already easy with Next.js `Head` component. |

---

## 9. References
- Next.js Documentation – https://nextjs.org/docs
- shadcn/ui – https://ui.shadcn.com/
- Dockerfile Best Practices – https://docs.docker.com/develop/develop-images/dockerfile_best-practices/
- Cloudflare Pages Deployments – https://developers.cloudflare.com/pages/
- OpenAI API – https://platform.openai.com/docs/api-reference

---

*End of Design Document*