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

	"github.com/remotejob/pi-orca-portofolio/backend/internal/assistant"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/httpapi"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
)

func main() {
	if err := run(); err != nil {
		slog.Error("server stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	projects, err := portfolio.Projects()
	if err != nil {
		return err
	}
	english, russian, err := portfolio.Facts()
	if err != nil {
		return err
	}
	var asker httpapi.Asker
	if url := os.Getenv("AI_GATEWAY_URL"); url != "" {
		asker = assistant.New(url, english, russian, &http.Client{Timeout: 30 * time.Second})
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	server := &http.Server{
		Addr:              ":" + port,
		Handler:           httpapi.New(projects, asker),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      40 * time.Second,
		IdleTimeout:       2 * time.Minute,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()
	slog.Info("listening", "port", port, "aiDemo", asker != nil)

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
