# Build stage
FROM golang:1.23-alpine AS builder
WORKDIR /app

# Cache go.mod (go.sum may be absent for minimal module)
COPY go.mod ./
RUN go mod download

# Copy source code
COPY . ./

# Build binary (disable CGO)
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /app/server ./cmd/server/main.go

# Runtime stage
FROM alpine:latest
COPY --from=builder /app/server /server
EXPOSE 8080
ENTRYPOINT ["/server"]
