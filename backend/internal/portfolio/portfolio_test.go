package portfolio

import (
	"encoding/json"
	"fmt"
	"os"
	"regexp"
	"slices"
	"strings"
	"testing"
)

// TestRussianMatchesEnglish keeps portfolio.ru.json a translation of
// portfolio.json: same structure and facts, different words.
func TestRussianMatchesEnglish(t *testing.T) {
	russian, err := os.ReadFile("portfolio.ru.json")
	if err != nil {
		t.Fatal(err)
	}
	var en, ru any
	if err := json.Unmarshal(raw, &en); err != nil {
		t.Fatalf("parse portfolio.json: %v", err)
	}
	if err := json.Unmarshal(russian, &ru); err != nil {
		t.Fatalf("parse portfolio.ru.json: %v", err)
	}
	compare(t, "", "", en, ru)
}

// compare walks both values together. key is the nearest object key, so that
// the strings in a "tags" array are checked as tags.
func compare(t *testing.T, path, key string, en, ru any) {
	t.Helper()
	switch en := en.(type) {
	case map[string]any:
		translated, ok := ru.(map[string]any)
		if !ok {
			t.Errorf("%s: Russian value is %T, want an object", path, ru)
			return
		}
		for k, value := range en {
			if other, ok := translated[k]; ok {
				compare(t, path+"."+k, k, value, other)
			} else {
				t.Errorf("%s.%s: missing in Russian", path, k)
			}
		}
		for k := range translated {
			if _, ok := en[k]; !ok {
				t.Errorf("%s.%s: only in Russian", path, k)
			}
		}
	case []any:
		translated, ok := ru.([]any)
		if !ok {
			t.Errorf("%s: Russian value is %T, want an array", path, ru)
			return
		}
		if len(en) != len(translated) {
			t.Errorf("%s: %d items in English, %d in Russian", path, len(en), len(translated))
			return
		}
		for i := range en {
			compare(t, fmt.Sprintf("%s[%d]", path, i), key, en[i], translated[i])
		}
	case string:
		translated, ok := ru.(string)
		if !ok {
			t.Errorf("%s: Russian value is %T, want a string", path, ru)
			return
		}
		compareText(t, path, key, en, translated)
	default: // numbers, such as skill years
		if en != ru {
			t.Errorf("%s: %v in English, %v in Russian", path, en, ru)
		}
	}
}

var digits = regexp.MustCompile("[0-9]+")

func compareText(t *testing.T, path, key, en, ru string) {
	t.Helper()
	switch key {
	case "id", "url", "tags": // never translated
		if en != ru {
			t.Errorf("%s: %q in English, %q in Russian", path, en, ru)
		}
		return
	}
	if (strings.TrimSpace(en) == "") != (strings.TrimSpace(ru) == "") {
		t.Errorf("%s: empty in one language only: %q, %q", path, en, ru)
	}
	// Word order may differ between the languages, the numbers may not.
	enNumbers, ruNumbers := digits.FindAllString(en, -1), digits.FindAllString(ru, -1)
	slices.Sort(enNumbers)
	slices.Sort(ruNumbers)
	if !slices.Equal(enNumbers, ruNumbers) {
		t.Errorf("%s: numbers %v in English, %v in Russian", path, enNumbers, ruNumbers)
	}
}
