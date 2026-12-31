package mcpserver

import (
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/modelcontextprotocol/go-sdk/mcp"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/toolbox"
)

func TestClientCanReadThePortfolio(t *testing.T) {
	site, err := portfolio.Load()
	if err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(New(toolbox.New(site)))
	defer server.Close()
	client := mcp.NewClient(&mcp.Implementation{Name: "test", Version: "1"}, nil)
	session, err := client.Connect(t.Context(), &mcp.StreamableClientTransport{Endpoint: server.URL}, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer session.Close()

	list, err := session.ListTools(t.Context(), nil)
	if err != nil || len(list.Tools) != 5 {
		t.Fatalf("tools: %v, %v", list, err)
	}
	for _, tool := range list.Tools {
		if !tool.Annotations.ReadOnlyHint {
			t.Errorf("%s must be marked read-only", tool.Name)
		}
	}
	result, err := session.CallTool(t.Context(), &mcp.CallToolParams{Name: "read_project", Arguments: map[string]any{"id": "gpu-homelab-use", "lang": "ru"}})
	if err != nil || result.IsError {
		t.Fatalf("read_project: %+v, %v", result, err)
	}
	if raw, _ := json.Marshal(result.StructuredContent); !strings.Contains(string(raw), "видеокарте") {
		t.Errorf("content: %s", raw)
	}
	result, err = session.CallTool(t.Context(), &mcp.CallToolParams{Name: "read_project", Arguments: map[string]any{"id": "nope"}})
	if err != nil || !result.IsError {
		t.Errorf("an unknown project must be a tool error: %+v, %v", result, err)
	}
}
