package agent

import (
	"context"
	"strings"
	"testing"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/llm"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/toolbox"
)

// script replays replies and keeps the requests.
type script struct {
	replies  []llm.Reply
	requests []llm.Request
}

func (s *script) Complete(ctx context.Context, req llm.Request) (llm.Reply, error) {
	return s.Stream(ctx, req, func(string) {})
}

func (s *script) Stream(_ context.Context, req llm.Request, onText func(string)) (llm.Reply, error) {
	s.requests = append(s.requests, req)
	reply := s.replies[min(len(s.requests), len(s.replies))-1]
	if reply.Text != "" {
		onText(reply.Text)
	}
	return reply, nil
}

func call(name, arguments string) llm.ToolCall {
	return llm.ToolCall{ID: name, Type: "function", Function: llm.Function{Name: name, Arguments: arguments}}
}

func run(t *testing.T, s *script, question string) []Event {
	t.Helper()
	site, err := portfolio.Load()
	if err != nil {
		t.Fatal(err)
	}
	var events []Event
	err = New(s, toolbox.New(site)).Run(t.Context(), []llm.Message{{Role: "user", Content: question}}, func(e Event) { events = append(events, e) })
	if err != nil {
		t.Fatal(err)
	}
	return events
}

func types(events []Event) string {
	var all []string
	for _, e := range events {
		all = append(all, e.Type)
	}
	return strings.Join(all, " ")
}

func TestWriterSeesOnlyWhatWasLookedUp(t *testing.T) {
	s := &script{replies: []llm.Reply{
		{Text: "made up", Usage: llm.Usage{Input: 1, Output: 1}}, // the first plan has no lookup
		{ToolCalls: []llm.ToolCall{
			call("read_project", `{"id":"gpu-homelab-use"}`), call("read_project", `{"id":"nope"}`), call("hack", ""), call("look_up_skills", "{"),
		}, Usage: llm.Usage{Input: 10, Output: 1}},
		{Text: "175 секунд [[gpu-homelab-use]]", Usage: llm.Usage{Input: 20, Output: 2}},
	}}
	events := run(t, s, "Что показал тест?")
	if got := types(events); got != "step step step step text done" {
		t.Fatalf("events: %s", got)
	}
	if e := events[0]; e.Failed || e.Sources[0] != "gpu-homelab-use" {
		t.Errorf("first step: %+v", e)
	}
	for _, e := range events[1:4] {
		if !e.Failed || len(e.Sources) != 0 {
			t.Errorf("must fail without a source: %+v", e)
		}
	}
	if e := events[5]; e.Calls != 3 || e.InputTokens != 31 || e.OutputTokens != 4 {
		t.Errorf("done: %+v", e)
	}
	writer := s.requests[2]
	prompt := writer.Messages[0].Content
	if writer.Tools != nil || !strings.Contains(prompt, "[[gpu-homelab-use]]") || strings.Contains(prompt, "Kubernetes") {
		t.Error("the writer must have no tools and only the facts that were looked up")
	}
	if !strings.Contains(prompt, "Алексей Базукин") || !strings.Contains(prompt, "видеокарте") {
		t.Error("a Russian question must get the Russian texts")
	}
}

func TestSkippedLookupGivesNoFacts(t *testing.T) {
	s := &script{replies: []llm.Reply{{ToolCalls: []llm.ToolCall{call("skip_lookup", "{}")}}, {Text: "Hello"}}}
	if got := types(run(t, s, "Hi")); got != "step text done" {
		t.Errorf("events: %s", got)
	}
	if !strings.Contains(s.requests[1].Messages[0].Content, "LOOKED UP: nothing") {
		t.Error("the writer must know that nothing was looked up")
	}
}

func TestPlannerThatOnlyTalksGivesNoFacts(t *testing.T) {
	s := &script{replies: []llm.Reply{{Text: "made up"}, {Text: "made up"}, {Text: "I cannot say"}}}
	events := run(t, s, "Go?")
	if got := types(events); got != "step text done" || events[1].Text != "I cannot say" {
		t.Errorf("events: %s, %+v", got, events)
	}
	if !strings.Contains(s.requests[2].Messages[0].Content, "LOOKED UP: nothing") {
		t.Error("the writer must know that nothing was looked up")
	}
}
