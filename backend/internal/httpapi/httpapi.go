// Package httpapi serves the JSON API, the agent's event stream and the MCP endpoint.
package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/agent"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/llm"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/match"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
)

const (
	maxBodyBytes     = 64 << 10
	maxQuestionRunes = 500
	maxHistoryRunes  = 2000
	maxMessages      = 12
	minVacancyRunes  = 40
	maxVacancyRunes  = 6000
	answerTimeout    = 60 * time.Second
)

type Agent interface {
	Run(ctx context.Context, conversation []llm.Message, emit func(agent.Event)) error
}

type Matcher interface {
	Match(ctx context.Context, vacancy string, lang portfolio.Lang, emit func(match.Item)) error
}

type Config struct {
	Projects []portfolio.Project
	MCP      http.Handler
	// Agent and Matcher are nil when no model is configured.
	Agent   Agent
	Matcher Matcher
}

func New(c Config) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("GET /api/projects", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, c.Projects)
	})
	mux.HandleFunc("GET /api/projects/{id}", func(w http.ResponseWriter, r *http.Request) {
		for _, p := range c.Projects {
			if p.ID == r.PathValue("id") {
				writeJSON(w, http.StatusOK, p)
				return
			}
		}
		writeError(w, http.StatusNotFound, "No project has this ID.")
	})
	mux.HandleFunc("POST /api/agent", runAgent(c.Agent))
	mux.HandleFunc("POST /api/match", runMatch(c.Matcher))
	mux.Handle("/mcp", c.MCP)
	mux.HandleFunc("/", func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, http.StatusNotFound, "There is nothing at this address.")
	})
	mux.HandleFunc("/api/projects", methodNotAllowed("GET"))
	mux.HandleFunc("/api/agent", methodNotAllowed("POST"))
	mux.HandleFunc("/api/match", methodNotAllowed("POST"))
	return mux
}

func runAgent(a Agent) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if a == nil {
			writeError(w, http.StatusServiceUnavailable, "The agent is not configured.")
			return
		}
		var in struct {
			Messages []struct {
				Role    string `json:"role"`
				Content string `json:"content"`
			} `json:"messages"`
		}
		if !readJSON(w, r, &in) {
			return
		}
		if len(in.Messages) == 0 || len(in.Messages) > maxMessages {
			writeError(w, http.StatusBadRequest, "Send 1 to 12 messages.")
			return
		}
		conversation := make([]llm.Message, len(in.Messages))
		for i, m := range in.Messages {
			// The visitor and the agent take turns, and the visitor speaks last.
			role, limit := "user", maxQuestionRunes
			if (len(in.Messages)-i)%2 == 0 {
				role, limit = "assistant", maxHistoryRunes
			}
			text := strings.TrimSpace(m.Content)
			if n := utf8.RuneCountInString(text); m.Role != role || n == 0 || n > limit {
				writeError(w, http.StatusBadRequest, "Messages must alternate, end with the visitor's, and have 1 to 500 characters.")
				return
			}
			conversation[i] = llm.Message{Role: role, Content: text}
		}

		stream(w, r, func(ctx context.Context, send func(string, any)) error {
			return a.Run(ctx, conversation, func(e agent.Event) { send(e.Type, e) })
		})
	}
}

// stream runs a job that reports its progress as server-sent events.
func stream(w http.ResponseWriter, r *http.Request, job func(ctx context.Context, send func(name string, data any)) error) {
	ctx, cancel := context.WithTimeout(r.Context(), answerTimeout)
	defer cancel()
	control := http.NewResponseController(w)
	open := false
	send := func(name string, data any) {
		if !open {
			open = true
			w.Header().Set("Content-Type", "text/event-stream")
			w.Header().Set("Cache-Control", "no-store")
			w.Header().Set("X-Accel-Buffering", "no")
		}
		raw, _ := json.Marshal(data)
		if _, err := fmt.Fprintf(w, "event: %s\ndata: %s\n\n", name, raw); err != nil {
			cancel()
			return
		}
		_ = control.Flush()
	}
	err := job(ctx, send)
	if err == nil {
		return
	}
	status, text := explain(r, err)
	if !open {
		writeError(w, status, text)
		return
	}
	// The status line is gone, so the stream carries the failure.
	send("error", map[string]int{"status": status})
}

func runMatch(m Matcher) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if m == nil {
			writeError(w, http.StatusServiceUnavailable, "The vacancy check is not configured.")
			return
		}
		var in struct {
			Vacancy string `json:"vacancy"`
			Lang    string `json:"lang"`
		}
		if !readJSON(w, r, &in) {
			return
		}
		vacancy := strings.TrimSpace(in.Vacancy)
		if n := utf8.RuneCountInString(vacancy); n < minVacancyRunes || n > maxVacancyRunes {
			writeError(w, http.StatusBadRequest, "The vacancy must have 40 to 6000 characters.")
			return
		}
		lang := portfolio.English
		if in.Lang == string(portfolio.Russian) {
			lang = portfolio.Russian
		}
		stream(w, r, func(ctx context.Context, send func(string, any)) error {
			err := m.Match(ctx, vacancy, lang, func(item match.Item) { send("item", item) })
			if err == nil {
				send("done", struct{}{})
			}
			return err
		})
	}
}

func explain(r *http.Request, err error) (int, string) {
	if errors.Is(err, match.ErrNotVacancy) {
		return http.StatusUnprocessableEntity, "No job requirements were found in the text."
	}
	if errors.Is(err, llm.ErrLimit) {
		return http.StatusTooManyRequests, "The daily limit is reached. Try again tomorrow."
	}
	if r.Context().Err() == nil {
		slog.Error("model request failed", "path", r.URL.Path, "requestId", r.Header.Get("X-Request-Id"), "error", err)
	}
	return http.StatusBadGateway, "The model did not answer. Try again in a moment."
}

func readJSON(w http.ResponseWriter, r *http.Request, into any) bool {
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodyBytes)).Decode(into); err != nil {
		writeError(w, http.StatusBadRequest, "Send valid JSON of at most 64 KB.")
		return false
	}
	return true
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
