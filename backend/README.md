# Portafolio‑PI Backend

A JSON API written in Go using only the standard library. All code is in `cmd/server/main.go`.

## Run

```bash
cd backend
go run ./cmd/server
```

With Docker:

```bash
cd backend
docker build -t portafolio-pi-backend .
docker run --rm -p 8080:8080 portafolio-pi-backend
```

The Dockerfile compiles a static `linux/amd64` binary with Go 1.23 and copies it into an Alpine image.

## Configuration

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `8080` | Port the server listens on |

## Endpoints

| Path | Behaviour |
|------|-----------|
| `/api/projects` | Returns the project list as a JSON array |
| `/api/ai-demo` | Accepts `{"prompt": "..."}` and returns `{"response": "..."}` |

```bash
curl http://localhost:8080/api/projects

curl -X POST http://localhost:8080/api/ai-demo \
  -H 'Content-Type: application/json' \
  -d '{"prompt": "Hello"}'
# {"response":"AI response to: Hello"}
```

## Current limitations

- Projects are sample data hard-coded in `main.go`.
- `/api/ai-demo` echoes the prompt. It does not call an AI provider, and `OPENAI_API_KEY` is not read.
- Handlers do not check the HTTP method.
- There are no CORS headers, rate limits, request size limits or tests.

See the [design document](../doc/DESIGN.md) for the full API specification and planned work.
