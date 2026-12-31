// Package portfolio holds the site's content in English, portfolio.json, and
// Russian, portfolio.ru.json. The frontend build reads the same files.
package portfolio

import (
	"bytes"
	_ "embed"
	"encoding/json"
	"fmt"
)

//go:embed portfolio.json
var english []byte

//go:embed portfolio.ru.json
var russian []byte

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

// Projects returns the published projects in display order, in English.
func Projects() ([]Project, error) {
	var data struct {
		Projects []Project `json:"projects"`
	}
	if err := json.Unmarshal(english, &data); err != nil {
		return nil, fmt.Errorf("parse portfolio.json: %w", err)
	}
	return data.Projects, nil
}

// Facts returns the whole content in each language as compact JSON, for use as model context.
func Facts() (en, ru string, err error) {
	if en, err = compact(english); err != nil {
		return "", "", fmt.Errorf("parse portfolio.json: %w", err)
	}
	if ru, err = compact(russian); err != nil {
		return "", "", fmt.Errorf("parse portfolio.ru.json: %w", err)
	}
	return en, ru, nil
}

func compact(raw []byte) (string, error) {
	var out bytes.Buffer
	err := json.Compact(&out, raw)
	return out.String(), err
}
