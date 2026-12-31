# pi-orca-portofolio

Source for **Portafolio‑PI**, a portfolio site presenting AI engineering, DevOps and Go backend work. It pairs a Next.js frontend with a small Go JSON API, and targets Cloudflare for hosting.

## Status

Early scaffold. The backend runs; the frontend has no pages yet.

| Area | State |
|------|-------|
| Go API (`/api/projects`, `/api/ai-demo`) | Works, with sample data and a stubbed AI response |
| Backend Docker image | Builds |
| Next.js frontend | Configuration and dependencies only; no `app/` directory or lockfile |
| Deployment | Script drafted, not yet usable end to end (see [deploy/README.md](deploy/README.md)) |
| CI/CD, automated tests | Not implemented |

## Repository layout

```text
.
├── backend/     Go API and Dockerfile
├── deploy/      Image build and push script
├── doc/         Product and design documents
└── frontend/    Next.js project configuration
```

## Quick start

Run the API with Go 1.23 or later:

```bash
cd backend
go run ./cmd/server
```

Or with Docker, from the repository root:

```bash
docker build -t portafolio-pi-backend ./backend
docker run --rm -p 8080:8080 portafolio-pi-backend
```

Then check it:

```bash
curl http://localhost:8080/api/projects
```

## Documentation

- [Product overview](doc/PRODUCT.md): audience, features and roadmap
- [Design](doc/DESIGN.md): architecture, API specification and known gaps
- [Backend](backend/README.md): running and configuring the API
- [Frontend](frontend/README.md): stack and remaining setup
- [Deployment](deploy/README.md): script usage and current limitations
