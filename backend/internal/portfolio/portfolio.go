// Package portfolio holds the site's content in English, portfolio.json, and
// Russian, portfolio.ru.json. The frontend build reads the same files.
package portfolio

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"strings"
	"unicode"
)

//go:embed portfolio.json
var english []byte

//go:embed portfolio.ru.json
var russian []byte

type Lang string

const (
	English Lang = "en"
	Russian Lang = "ru"
)

// LangOf returns the language whose texts suit a question. Any Cyrillic letter selects Russian.
func LangOf(text string) Lang {
	if strings.ContainsFunc(text, func(r rune) bool { return unicode.Is(unicode.Cyrillic, r) }) {
		return Russian
	}
	return English
}

type Link struct {
	Label string `json:"label"`
	Text  string `json:"text"`
	URL   string `json:"url"`
}

type Profile struct {
	Name         string `json:"name"`
	Role         string `json:"role"`
	Lead         string `json:"lead"`
	Summary      string `json:"summary"`
	Availability string `json:"availability"`
	Languages    string `json:"languages"`
	Links        []Link `json:"links"`
}

type Project struct {
	ID          string   `json:"id"`
	Title       string   `json:"title"`
	Date        string   `json:"date"`
	Description string   `json:"description"`
	Tags        []string `json:"tags"`
	Results     []string `json:"results"`
	Limitations []string `json:"limitations"`
	URL         string   `json:"url"`
}

type Job struct {
	Years string `json:"years"`
	Role  string `json:"role"`
	Place string `json:"place,omitempty"`
	Work  string `json:"work,omitempty"`
}

type Skill struct {
	Name  string `json:"name"`
	Years int    `json:"years"`
}

type SkillGroup struct {
	Group string  `json:"group"`
	Items []Skill `json:"items"`
}

// Content is everything the site says, in one language.
type Content struct {
	Profile  Profile      `json:"profile"`
	Projects []Project    `json:"projects"`
	Jobs     []Job        `json:"jobs"`
	Skills   []SkillGroup `json:"skills"`
}

// Site holds the content in both languages.
type Site map[Lang]Content

func Load() (Site, error) {
	site := Site{}
	for lang, raw := range map[Lang][]byte{English: english, Russian: russian} {
		var c Content
		if err := json.Unmarshal(raw, &c); err != nil {
			return nil, fmt.Errorf("parse %s content: %w", lang, err)
		}
		site[lang] = c
	}
	return site, nil
}
