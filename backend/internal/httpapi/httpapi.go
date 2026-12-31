// Package httpapi serves the JSON API.
package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"unicode/utf8"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/assistant"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
)

const (
	maxBodyBytes   = 4 << 10
	maxPromptRunes = 500
)

// Asker answers a question about the portfolio.
type Asker interface {
	Ask(ctx context.Context, question string) (string, error)
}

// New builds the handler. A nil asker turns the AI demo off.
func New(projects []portfolio.Project, asker Asker) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("GET /api/projects", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, projects)
	})
	mux.HandleFunc("GET /api/projects/{id}", func(w http.ResponseWriter, r *http.Request) {
		for _, p := range projects {
			if p.ID == r.PathValue("id") {
				writeJSON(w, http.StatusOK, p)
				return
			}
		}
		writeError(w, http.StatusNotFound, "No project has this ID.")
	})
	mux.HandleFunc("POST /api/ai-demo", aiDemo(asker))
	mux.HandleFunc("/", func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, http.StatusNotFound, "There is nothing at this address.")
	})
	mux.HandleFunc("/api/projects", methodNotAllowed("GET"))
	mux.HandleFunc("/api/ai-demo", methodNotAllowed("POST"))
	return mux
}

func aiDemo(asker Asker) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if asker == nil {
			writeError(w, http.StatusServiceUnavailable, "The AI demo is not configured.")
			return
		}
		var in struct {
			Prompt string `json:"prompt"`
		}
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodyBytes)).Decode(&in); err != nil {
			writeError(w, http.StatusBadRequest, "Send JSON with a \"prompt\" field.")
			return
		}
		prompt := strings.TrimSpace(in.Prompt)
		if n := utf8.RuneCountInString(prompt); n == 0 || n > maxPromptRunes {
			writeError(w, http.StatusBadRequest, "The question must have 1 to 500 characters.")
			return
		}
		answer, err := asker.Ask(r.Context(), prompt)
		if errors.Is(err, assistant.ErrLimit) {
			writeError(w, http.StatusTooManyRequests, "The demo has reached its daily limit. Try again tomorrow.")
			return
		}
		if err != nil {
			slog.Error("ai demo failed", "requestId", r.Header.Get("X-Request-Id"), "error", err)
			writeError(w, http.StatusBadGateway, "The model did not answer. Try again in a moment.")
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"response": answer})
	}
}

func methodNotAllowed(allow string) http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Allow", allow)
		writeError(w, http.StatusMethodNotAllowed, "Use "+allow+" for this address.")
	}
}

func writeError(w http.ResponseWriter, status int, text string) {
	writeJSON(w, status, map[string]string{"error": text})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.Warn("write response", "error", err)
	}
}
