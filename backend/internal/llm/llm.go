// Package llm talks to the model gateway in the Worker, in the OpenAI chat format.
package llm

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
)

// ErrLimit means the daily number of model calls is used up.
var ErrLimit = errors.New("daily model limit reached")

type Message struct {
	Role       string     `json:"role"`
	Content    string     `json:"content"`
	ToolCalls  []ToolCall `json:"tool_calls,omitempty"`
	ToolCallID string     `json:"tool_call_id,omitempty"`
}

type ToolCall struct {
	ID       string   `json:"id"`
	Type     string   `json:"type"`
	Function Function `json:"function"`
}

type Function struct {
	Name      string `json:"name"`
	Arguments string `json:"arguments"`
}

type Tool struct {
	Type     string   `json:"type"`
	Function ToolSpec `json:"function"`
}

type ToolSpec struct {
	Name        string         `json:"name"`
	Description string         `json:"description"`
	Parameters  map[string]any `json:"parameters"`
}

type Request struct {
	Messages       []Message      `json:"messages"`
	Tools          []Tool         `json:"tools,omitempty"`
	ResponseFormat map[string]any `json:"response_format,omitempty"`
	MaxTokens      int            `json:"max_completion_tokens"`
	Stream         bool           `json:"stream"`
}

type Usage struct {
	Input  int `json:"prompt_tokens"`
	Output int `json:"completion_tokens"`
}

type Reply struct {
	Text      string
	ToolCalls []ToolCall
	Usage     Usage
}

type Client struct {
	url  string
	http *http.Client
}

func New(url string, client *http.Client) *Client { return &Client{url, client} }

type choice struct {
	Message Message `json:"message"`
	Delta   struct {
		Content   string `json:"content"`
		ToolCalls []struct {
			Index int `json:"index"`
			ToolCall
		} `json:"tool_calls"`
	} `json:"delta"`
}

type payload struct {
	Choices []choice `json:"choices"`
	Usage   *Usage   `json:"usage"`
}

// Complete returns one whole reply.
func (c *Client) Complete(ctx context.Context, req Request) (Reply, error) {
	req.Stream = false
	res, err := c.post(ctx, req)
	if err != nil {
		return Reply{}, err
	}
	defer res.Body.Close()
	var out payload
	if err := json.NewDecoder(io.LimitReader(res.Body, 256<<10)).Decode(&out); err != nil {
		return Reply{}, fmt.Errorf("decode model reply: %w", err)
	}
	if len(out.Choices) == 0 {
		return Reply{}, errors.New("model returned no choices")
	}
	reply := Reply{Text: out.Choices[0].Message.Content, ToolCalls: out.Choices[0].Message.ToolCalls}
	if out.Usage != nil {
		reply.Usage = *out.Usage
	}
	return reply, nil
}

// Stream passes text to onText as it arrives and returns the whole reply.
func (c *Client) Stream(ctx context.Context, req Request, onText func(string)) (Reply, error) {
	req.Stream = true
	res, err := c.post(ctx, req)
	if err != nil {
		return Reply{}, err
	}
	defer res.Body.Close()

	var reply Reply
	var text strings.Builder
	lines := bufio.NewScanner(io.LimitReader(res.Body, 1<<20))
	lines.Buffer(nil, 256<<10)
	done := false
	for lines.Scan() {
		data, ok := strings.CutPrefix(lines.Text(), "data:")
		if data = strings.TrimSpace(data); !ok || data == "" {
			continue
		}
		if data == "[DONE]" {
			done = true
			break
		}
		var part payload
		if err := json.Unmarshal([]byte(data), &part); err != nil {
			return Reply{}, fmt.Errorf("decode model stream: %w", err)
		}
		if part.Usage != nil {
			reply.Usage = *part.Usage
		}
		if len(part.Choices) == 0 {
			continue
		}
		delta := part.Choices[0].Delta
		if delta.Content != "" {
			text.WriteString(delta.Content)
			onText(delta.Content)
		}
		for _, call := range delta.ToolCalls {
			if call.Index < 0 || call.Index > 15 {
				return Reply{}, fmt.Errorf("tool call index %d", call.Index)
			}
			for len(reply.ToolCalls) <= call.Index {
				reply.ToolCalls = append(reply.ToolCalls, ToolCall{Type: "function"})
			}
			target := &reply.ToolCalls[call.Index]
			if call.ID != "" {
				target.ID = call.ID
			}
			target.Function.Name += call.Function.Name
			target.Function.Arguments += call.Function.Arguments
		}
	}
	if err := lines.Err(); err != nil {
		return Reply{}, fmt.Errorf("read model stream: %w", err)
	}
	if !done {
		return Reply{}, errors.New("model stream ended early")
	}
	reply.Text = text.String()
	return reply, nil
}

func (c *Client) post(ctx context.Context, body Request) (*http.Response, error) {
	raw, err := json.Marshal(body)
	if err != nil {
		return nil, err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.url, bytes.NewReader(raw))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	res, err := c.http.Do(req)
	if err != nil {
		return nil, fmt.Errorf("call model gateway: %w", err)
	}
	if res.StatusCode == http.StatusOK {
		return res, nil
	}
	res.Body.Close()
	if res.StatusCode == http.StatusTooManyRequests {
		return nil, ErrLimit
	}
	return nil, fmt.Errorf("model gateway returned %d", res.StatusCode)
}
