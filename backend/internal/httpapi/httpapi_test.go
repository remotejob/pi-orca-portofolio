package httpapi

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/agent"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/llm"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/match"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
)

type fake struct {
	err  error
	late bool // fail after the first event
}

func (f fake) Run(_ context.Context, c []llm.Message, emit func(agent.Event)) error {
	if f.err != nil && !f.late {
		return f.err
	}
	emit(agent.Event{Type: "text", Text: "re: " + c[len(c)-1].Content})
	return f.err
}

func (f fake) Match(_ context.Context, _ string, _ portfolio.Lang, emit func(match.Item)) error {
	if f.err == nil {
		emit(match.Item{Requirement: "Dev"})
	}
	return f.err
}

func TestAPI(t *testing.T) {
	site, err := portfolio.Load()
	if err != nil {
		t.Fatal(err)
	}
	projects := site[portfolio.English].Projects
	ask := func(q string) string { return `{"messages":[{"role":"user","content":"` + q + `"}]}` }
	vacancy := func(n int) string { return `{"vacancy":"` + strings.Repeat("ж", n) + `"}` }
	secret := errors.New("secret")
	tests := []struct {
		name, method, path, body string
		fake                     *fake
		status                   int
		contains                 string
	}{
		{"health", "GET", "/healthz", "", &fake{}, 200, "ok"},
		{"list", "GET", "/api/projects", "", &fake{}, 200, projects[0].ID},
		{"one", "GET", "/api/projects/" + projects[0].ID, "", &fake{}, 200, projects[0].URL},
		{"unknown project", "GET", "/api/projects/nope", "", &fake{}, 404, "error"},
		{"unknown path", "GET", "/api/nope", "", &fake{}, 404, "error"},
		{"list wrong method", "POST", "/api/projects", "", &fake{}, 405, "GET"},
		{"agent wrong method", "GET", "/api/agent", "", &fake{}, 405, "POST"},
		{"agent", "POST", "/api/agent", ask(" Go? "), &fake{}, 200, "event: text\ndata: {\"text\":\"re: Go?\"}\n\n"},
		{"agent follow-up", "POST", "/api/agent", `{"messages":[{"role":"user","content":"a"},{"role":"assistant","content":"b"},{"role":"user","content":"c"}]}`, &fake{}, 200, "re: c"},
		{"agent wrong order", "POST", "/api/agent", `{"messages":[{"role":"assistant","content":"a"}]}`, &fake{}, 400, "error"},
		{"agent system role", "POST", "/api/agent", `{"messages":[{"role":"system","content":"a"}]}`, &fake{}, 400, "error"},
		{"agent no messages", "POST", "/api/agent", "{}", &fake{}, 400, "error"},
		{"agent bad json", "POST", "/api/agent", "nope", &fake{}, 400, "JSON"},
		{"agent empty", "POST", "/api/agent", ask(" "), &fake{}, 400, "500"},
		{"agent 500 letters", "POST", "/api/agent", ask(strings.Repeat("ж", 500)), &fake{}, 200, "ж"},
		{"agent 501 letters", "POST", "/api/agent", ask(strings.Repeat("ж", 501)), &fake{}, 400, "500"},
		{"agent limit", "POST", "/api/agent", ask("x"), &fake{err: llm.ErrLimit}, 429, "daily limit"},
		{"agent failure", "POST", "/api/agent", ask("x"), &fake{err: secret}, 502, "Try again"},
		{"agent late failure", "POST", "/api/agent", ask("x"), &fake{err: secret, late: true}, 200, "event: error\ndata: {\"status\":502}"},
		{"agent off", "POST", "/api/agent", ask("x"), nil, 503, "not configured"},
		{"match", "POST", "/api/match", vacancy(40), &fake{}, 200, "event: done"},
		{"match short", "POST", "/api/match", vacancy(39), &fake{}, 400, "6000"},
		{"match long", "POST", "/api/match", vacancy(6001), &fake{}, 400, "6000"},
		{"match not a vacancy", "POST", "/api/match", vacancy(40), &fake{err: match.ErrNotVacancy}, 422, "requirements"},
		{"match failure", "POST", "/api/match", vacancy(40), &fake{err: secret}, 502, "Try again"},
		{"match off", "POST", "/api/match", vacancy(40), nil, 503, "not configured"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			config := Config{Projects: projects, MCP: http.NotFoundHandler()}
			if tt.fake != nil {
				config.Agent, config.Matcher = tt.fake, tt.fake
			}
			rec := httptest.NewRecorder()
			New(config).ServeHTTP(rec, httptest.NewRequest(tt.method, tt.path, strings.NewReader(tt.body)))
			if rec.Code != tt.status {
				t.Errorf("status = %d, want %d", rec.Code, tt.status)
			}
			if !strings.Contains(rec.Body.String(), tt.contains) {
				t.Errorf("body %q does not contain %q", rec.Body, tt.contains)
			}
			if strings.Contains(rec.Body.String(), "secret") {
				t.Error("internal error leaked")
			}
		})
	}
}
