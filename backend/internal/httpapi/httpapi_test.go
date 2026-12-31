package httpapi

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/assistant"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
)

type fakeAsker struct{ err error }

func (f fakeAsker) Ask(_ context.Context, q string) (string, error) { return "re: " + q, f.err }

func TestAPI(t *testing.T) {
	projects, err := portfolio.Projects()
	if err != nil || len(projects) == 0 {
		t.Fatalf("projects: %d, %v", len(projects), err)
	}
	ok := fakeAsker{}
	tests := []struct {
		name, method, path, body string
		asker                    Asker
		status                   int
		contains                 string
	}{
		{"health", "GET", "/healthz", "", ok, 200, "ok"},
		{"list", "GET", "/api/projects", "", ok, 200, projects[0].ID},
		{"one", "GET", "/api/projects/" + projects[0].ID, "", ok, 200, projects[0].URL},
		{"unknown project", "GET", "/api/projects/nope", "", ok, 404, "error"},
		{"unknown path", "GET", "/api/nope", "", ok, 404, "error"},
		{"list wrong method", "POST", "/api/projects", "", ok, 405, "GET"},
		{"ask wrong method", "GET", "/api/ai-demo", "", ok, 405, "POST"},
		{"ask", "POST", "/api/ai-demo", `{"prompt":" Go? "}`, ok, 200, "re: Go?"},
		{"ask bad json", "POST", "/api/ai-demo", "nope", ok, 400, "prompt"},
		{"ask empty", "POST", "/api/ai-demo", `{"prompt":"  "}`, ok, 400, "500"},
		{"ask 500 letters", "POST", "/api/ai-demo", `{"prompt":"` + strings.Repeat("ж", 500) + `"}`, ok, 200, "ж"},
		{"ask 501 letters", "POST", "/api/ai-demo", `{"prompt":"` + strings.Repeat("ж", 501) + `"}`, ok, 400, "500"},
		{"ask huge body", "POST", "/api/ai-demo", `{"prompt":"` + strings.Repeat("a", 5000) + `"}`, ok, 400, "error"},
		{"ask limit", "POST", "/api/ai-demo", `{"prompt":"x"}`, fakeAsker{assistant.ErrLimit}, 429, "daily limit"},
		{"ask failure hides detail", "POST", "/api/ai-demo", `{"prompt":"x"}`, fakeAsker{errors.New("secret")}, 502, "Try again"},
		{"ask off", "POST", "/api/ai-demo", `{"prompt":"x"}`, nil, 503, "not configured"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := httptest.NewRecorder()
			New(projects, tt.asker).ServeHTTP(rec, httptest.NewRequest(tt.method, tt.path, strings.NewReader(tt.body)))
			if rec.Code != tt.status {
				t.Errorf("status = %d, want %d", rec.Code, tt.status)
			}
			if !strings.Contains(rec.Body.String(), tt.contains) {
				t.Errorf("body %q does not contain %q", rec.Body, tt.contains)
			}
			if strings.Contains(rec.Body.String(), "secret") {
				t.Error("internal error leaked")
			}
			if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
				t.Errorf("content type = %q", ct)
			}
		})
	}
}

func TestAssistant(t *testing.T) {
	status, reply := http.StatusOK, `{"response":" hi "}`
	gateway := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(status)
		_, _ = w.Write([]byte(reply))
	}))
	defer gateway.Close()
	client := assistant.New(gateway.URL, "{}", "{}", gateway.Client())

	if got, err := client.Ask(t.Context(), "q"); err != nil || got != "hi" {
		t.Errorf("Ask = %q, %v", got, err)
	}
	reply = `{"response":""}`
	if _, err := client.Ask(t.Context(), "q"); err == nil {
		t.Error("an empty answer must be an error")
	}
	status = http.StatusTooManyRequests
	if _, err := client.Ask(t.Context(), "q"); !errors.Is(err, assistant.ErrLimit) {
		t.Errorf("err = %v, want ErrLimit", err)
	}
}
