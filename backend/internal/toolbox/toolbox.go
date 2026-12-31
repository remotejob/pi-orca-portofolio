// Package toolbox holds the lookups that the page's agent and the MCP server share.
package toolbox

import (
	"fmt"
	"slices"
	"strings"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
)

// Sources other than project IDs. The page uses them as link targets.
const (
	SourceSkills     = "skills"
	SourceExperience = "experience"
	SourceContact    = "contact"
)

type Toolbox struct{ site portfolio.Site }

func New(site portfolio.Site) *Toolbox { return &Toolbox{site} }

func (t *Toolbox) Content(lang portfolio.Lang) portfolio.Content { return t.site[lang] }

func (t *Toolbox) ProjectIDs() []string {
	var ids []string
	for _, p := range t.site[portfolio.English].Projects {
		ids = append(ids, p.ID)
	}
	return ids
}

// Sources lists every ID an answer may cite.
func (t *Toolbox) Sources() []string {
	return append(t.ProjectIDs(), SourceSkills, SourceExperience, SourceContact)
}

func (t *Toolbox) Project(lang portfolio.Lang, id string) (portfolio.Project, error) {
	for _, p := range t.site[lang].Projects {
		if p.ID == id {
			return p, nil
		}
	}
	return portfolio.Project{}, fmt.Errorf("no project %q; the IDs are %s", id, strings.Join(t.ProjectIDs(), ", "))
}

type SkillResult struct {
	Found []portfolio.Skill `json:"found"`
	// NotListed names were asked for but are not on the site. That is an answer too.
	NotListed []string `json:"notListed"`
}

// Skills looks names up in both languages. Without names it returns every skill.
func (t *Toolbox) Skills(lang portfolio.Lang, names []string) SkillResult {
	out := SkillResult{Found: []portfolio.Skill{}, NotListed: []string{}}
	own, other := flat(t.site[lang]), flat(t.site[portfolio.English])
	if len(names) == 0 {
		out.Found = own
		return out
	}
	for _, name := range names {
		found := false
		for i := range own {
			if matches(own[i].Name, name) || matches(other[i].Name, name) {
				found = true
				if !slices.Contains(out.Found, own[i]) {
					out.Found = append(out.Found, own[i])
				}
			}
		}
		if !found {
			out.NotListed = append(out.NotListed, name)
		}
	}
	return out
}

func flat(c portfolio.Content) []portfolio.Skill {
	var all []portfolio.Skill
	for _, g := range c.Skills {
		all = append(all, g.Items...)
	}
	return all
}

// matches compares whole words, so that "Java" does not find "JavaScript".
func matches(skill, asked string) bool {
	split := func(s string) []string {
		return strings.FieldsFunc(strings.ToLower(s), func(r rune) bool { return strings.ContainsRune(" ,()", r) })
	}
	have, want := split(skill), split(asked)
	if len(want) == 0 {
		return false
	}
	contains := func(all, part []string) bool {
		for _, w := range part {
			if !slices.Contains(all, w) {
				return false
			}
		}
		return true
	}
	return contains(have, want) || contains(want, have)
}

func (t *Toolbox) Experience(lang portfolio.Lang) []portfolio.Job { return t.site[lang].Jobs }

type Contact struct {
	Name         string           `json:"name"`
	Role         string           `json:"role"`
	Summary      string           `json:"summary"`
	Availability string           `json:"availability"`
	Languages    string           `json:"languages"`
	Links        []portfolio.Link `json:"links"`
}

func (t *Toolbox) Contact(lang portfolio.Lang) Contact {
	p := t.site[lang].Profile
	return Contact{p.Name, p.Role, p.Summary, p.Availability, p.Languages, p.Links}
}
