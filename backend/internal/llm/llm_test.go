package llm

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
)

func serve(t *testing.T, status int, body string) *Client {
	t.Helper()
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(status)
		_, _ = w.Write([]byte(body))
	}))
	t.Cleanup(server.Close)
	return New(server.URL, server.Client())
}

func TestStreamJoinsTextAndToolCalls(t *testing.T) {
	client := serve(t, 200, `data: {"choices":[{"delta":{"content":"При"}}]}

data: {"choices":[{"delta":{"content":"вет"}}]}

data: {"choices":[{"delta":{"tool_calls":[{"index":1,"id":"b","function":{"name":"two","arguments":"{}"}}]}}]}

data: {"choices":[{"delta":{"tool_calls":[{"index":0,"id":"a","function":{"name":"one","arguments":"{\"id\":"}}]}}]}

data: {"choices":[{"delta":{"tool_calls":[{"index":0,"function":{"arguments":"\"x\"}"}}]}}]}

data: {"choices":[],"usage":{"prompt_tokens":7,"completion_tokens":3}}

data: [DONE]
`)
	var seen string
	reply, err := client.Stream(t.Context(), Request{}, func(s string) { seen += s })
	if err != nil {
		t.Fatal(err)
	}
	if seen != "Привет" || reply.Text != seen || reply.Usage != (Usage{7, 3}) {
		t.Errorf("text %q, seen %q, usage %v", reply.Text, seen, reply.Usage)
	}
	if len(reply.ToolCalls) != 2 || reply.ToolCalls[0].Function != (Function{"one", `{"id":"x"}`}) || reply.ToolCalls[1].ID != "b" {
		t.Errorf("tool calls %+v", reply.ToolCalls)
	}
}

func TestFailures(t *testing.T) {
	if _, err := serve(t, 429, "").Complete(t.Context(), Request{}); !errors.Is(err, ErrLimit) {
		t.Errorf("429: %v", err)
	}
	for name, body := range map[string]string{"cut off": "data: {\"choices\":[]}\n", "garbage": "data: nope\n"} {
		if _, err := serve(t, 200, body).Stream(t.Context(), Request{}, func(string) {}); err == nil {
			t.Errorf("%s: want an error", name)
		}
	}
}
