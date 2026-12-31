// Command server runs the portfolio API.
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/agent"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/httpapi"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/llm"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/match"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/mcpserver"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/toolbox"
)

func main() {
	if err := run(); err != nil {
		slog.Error("server stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	site, err := portfolio.Load()
	if err != nil {
		return err
	}
	tools := toolbox.New(site)
	config := httpapi.Config{Projects: site[portfolio.English].Projects, MCP: mcpserver.New(tools)}
	if url := os.Getenv("AI_GATEWAY_URL"); url != "" {
		// Each request sets its own deadline.
		model := llm.New(url, &http.Client{})
		config.Agent = agent.New(model, tools)
		config.Matcher = match.New(model, tools)
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	server := &http.Server{
		Addr:              ":" + port,
		Handler:           httpapi.New(config),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      75 * time.Second,
		IdleTimeout:       2 * time.Minute,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()
	slog.Info("listening", "port", port, "model", config.Agent != nil)

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
		shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if err := server.Shutdown(shutdown); err != nil && !errors.Is(err, http.ErrServerClosed) {
			return err
		}
		return nil
	}
}
