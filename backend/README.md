# Portafolio‑PI Backend

The API, the agent and the MCP server, in Go. The only direct dependency is the official MCP SDK.

| Package | Role |
|---------|------|
| `cmd/server` | Configuration, HTTP server, graceful shutdown |
| `internal/httpapi` | Routes, validation and responses |
| `internal/agent` | The agent: plans lookups, runs them, writes the answer |
| `internal/match` | Compares a vacancy with the portfolio and checks the model's evidence |
| `internal/toolbox` | The lookups shared by the agent and the MCP server |
| `internal/mcpserver` | MCP server with five read-only tools |
| `internal/llm` | Client for the model gateway, with streaming |
| `internal/portfolio` | Site content. `/api/projects` uses the English `portfolio.json`. The agent uses `portfolio.ru.json` when the question has Cyrillic letters. A test keeps the two files matched |

## Run

```bash
cd backend
go run ./cmd/server
curl http://localhost:8080/api/projects
```

Run this way, the agent and the vacancy check do not work, because there is no model gateway. Use `npm run dev` in the repository root to run the whole system.

## Configuration

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `8080` | Port to listen on |
| `AI_GATEWAY_URL` | none | Model gateway; the Worker sets it when it starts the container |

The API is specified in the [design document](../doc/DESIGN.md#4-api). The [architecture diagram](../doc/architecture.png) shows how the packages connect.

`GET /healthz` is for the Worker, which waits for it after starting the container. It is not public.

## Test

```bash
go vet ./... && go test ./...
```

## Image

The Dockerfile builds a static `linux/amd64` binary and runs it as a non‑root user on a distroless base.
