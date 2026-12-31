package assistant

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestFactsFollowTheQuestion(t *testing.T) {
	var sent string
	gateway := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		sent = string(body)
		_, _ = w.Write([]byte(`{"response":"ok"}`))
	}))
	defer gateway.Close()
	client := New(gateway.URL, "ENGLISH-FACTS", "RUSSIAN-FACTS", gateway.Client())

	for question, want := range map[string]string{
		"How much Go experience?":          "ENGLISH-FACTS",
		"Quanta esperienza con Go?":        "ENGLISH-FACTS",
		"Какой опыт с Go?":                 "RUSSIAN-FACTS",
		"Cloudflare Sandbox SDK, что это?": "RUSSIAN-FACTS",
	} {
		if _, err := client.Ask(t.Context(), question); err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(sent, want) || strings.Count(sent, "-FACTS") != 1 {
			t.Errorf("%q: want only %s in the request", question, want)
		}
	}
}
