# Portafolio‑PI Backend

A JSON API in Go, using only the standard library.

| Package | Role |
|---------|------|
| `cmd/server` | Configuration, HTTP server, graceful shutdown |
| `internal/httpapi` | Routes, validation and responses |
| `internal/assistant` | Prompt and client for the AI demo |
| `internal/portfolio` | Site content. `/api/projects` uses the English `portfolio.json`. The AI demo uses `portfolio.ru.json` when the question has Cyrillic letters. A test keeps the two files matched |

## Run

```bash
cd backend
go run ./cmd/server
curl http://localhost:8080/api/projects
```

Run this way, the AI demo answers 503 because it has no model gateway. Use `npm run dev` in the repository root to run the whole system.

## Configuration

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `8080` | Port to listen on |
| `AI_GATEWAY_URL` | none | Model gateway; the Worker sets it when it starts the container |

The API is specified in the [design document](../doc/DESIGN.md#4-api).

## Test

```bash
go vet ./... && go test ./...
```

## Image

The Dockerfile builds a static `linux/amd64` binary and runs it as a non‑root user on a distroless base.
