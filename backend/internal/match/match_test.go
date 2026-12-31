package match

import (
	"context"
	"errors"
	"testing"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/llm"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/toolbox"
)

// fake sends its text a few bytes at a time, as a model does.
type fake string

func (f fake) Stream(_ context.Context, _ llm.Request, onText func(string)) (llm.Reply, error) {
	for i := 0; i < len(f); i += 7 {
		onText(string(f[i:min(i+7, len(f))]))
	}
	return llm.Reply{Text: string(f)}, nil
}

func match(t *testing.T, reply string) ([]Item, error) {
	t.Helper()
	site, err := portfolio.Load()
	if err != nil {
		t.Fatal(err)
	}
	var items []Item
	err = New(fake(reply), toolbox.New(site)).Match(t.Context(), "vacancy", portfolio.English, func(i Item) { items = append(items, i) })
	return items, err
}

func TestKeepsOnlyRealEvidence(t *testing.T) {
	items, err := match(t, `{"isVacancy":true,"items":[
		{"requirement":"Kubernetes {prod}","reason":"5 \"years\" }","skills":["Kubernetes","Rust","OpenTelemetry"],"sources":["ai-agents-in-go","made-up"],"verdict":"strong"},
		{"requirement":"React","reason":"r","skills":["JavaScript"],"sources":[],"verdict":"gap"},
		{"requirement":"Fluent English","reason":"English C1","skills":["C"],"sources":["contact"],"verdict":"strong"},
		{"requirement":"Magic","reason":"r","skills":[],"sources":[],"verdict":"strong"},
		{"requirement":"PhD","reason":"r","skills":[],"sources":[],"verdict":"excellent"}]}`)
	if err != nil || len(items) != 5 {
		t.Fatalf("%d items, %v", len(items), err)
	}
	if first := items[0]; len(first.Skills) != 1 || first.Skills[0].Years != 5 || len(first.Sources) != 1 {
		t.Errorf("evidence: %+v", first)
	}
	if len(items[1].Skills) != 0 {
		t.Error("a gap must not show evidence")
	}
	if len(items[2].Skills) != 0 || items[2].Verdict != "strong" {
		t.Errorf("spoken English is not the C language: %+v", items[2])
	}
	if items[3].Verdict != "partial" || items[4].Verdict != "gap" {
		t.Errorf("verdicts: %q, %q", items[3].Verdict, items[4].Verdict)
	}
}

func TestRejects(t *testing.T) {
	for _, reply := range []string{`{"isVacancy":false,"items":[]}`, "{", ""} {
		if _, err := match(t, reply); !errors.Is(err, ErrNotVacancy) {
			t.Errorf("%q: err = %v", reply, err)
		}
	}
}
