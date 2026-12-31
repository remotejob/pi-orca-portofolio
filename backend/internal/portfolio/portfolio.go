// Package portfolio holds the site's content. The API embeds the
// English file, portfolio.json; the frontend build reads it and portfolio.ru.json.
package portfolio

import (
	_ "embed"
	"encoding/json"
	"fmt"
)

//go:embed portfolio.json
var raw []byte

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

// Projects returns the published projects in display order.
func Projects() ([]Project, error) {
	var data struct {
		Projects []Project `json:"projects"`
	}
	if err := json.Unmarshal(raw, &data); err != nil {
		return nil, fmt.Errorf("parse portfolio.json: %w", err)
	}
	return data.Projects, nil
}

// Facts returns the whole content as compact JSON, for use as model context.
func Facts() (string, error) {
	var data any
	if err := json.Unmarshal(raw, &data); err != nil {
		return "", fmt.Errorf("parse portfolio.json: %w", err)
	}
	compact, err := json.Marshal(data)
	return string(compact), err
}
