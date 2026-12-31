package toolbox

import (
	"slices"
	"testing"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
)

func TestSkills(t *testing.T) {
	site, err := portfolio.Load()
	if err != nil {
		t.Fatal(err)
	}
	tools := New(site)
	got := tools.Skills(portfolio.Russian, []string{"java", "Kubernetes", "Rust", "AI agents", ""})
	var names []string
	for _, s := range got.Found {
		names = append(names, s.Name)
	}
	if want := []string{"Java", "Kubernetes", "AI-агенты"}; !slices.Equal(names, want) {
		t.Errorf("found %q, want %q", names, want)
	}
	if want := []string{"Rust", ""}; !slices.Equal(got.NotListed, want) {
		t.Errorf("not listed %q, want %q", got.NotListed, want)
	}
	if all := tools.Skills(portfolio.English, nil); len(all.Found) < 30 {
		t.Errorf("all skills: got %d", len(all.Found))
	}
	if _, err := tools.Project(portfolio.English, "nope"); err == nil {
		t.Error("an unknown project must be an error")
	}
}
