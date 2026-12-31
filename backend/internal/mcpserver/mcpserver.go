// Package mcpserver lets a visitor's own AI assistant read the portfolio over MCP.
package mcpserver

import (
	"context"
	"net/http"

	"github.com/modelcontextprotocol/go-sdk/mcp"

	"github.com/remotejob/pi-orca-portofolio/backend/internal/portfolio"
	"github.com/remotejob/pi-orca-portofolio/backend/internal/toolbox"
)

type language struct {
	Lang string `json:"lang,omitempty" jsonschema:"en (default) or ru"`
}

func (l language) lang() portfolio.Lang {
	if l.Lang == string(portfolio.Russian) {
		return portfolio.Russian
	}
	return portfolio.English
}

type projectInput struct {
	language
	ID string `json:"id" jsonschema:"project ID from list_projects"`
}

type skillsInput struct {
	language
	Names []string `json:"names,omitempty" jsonschema:"skill names; leave out for all skills"`
}

type summary struct {
	ID    string   `json:"id"`
	Title string   `json:"title"`
	Date  string   `json:"date"`
	Tags  []string `json:"tags"`
}

type projectList struct {
	Projects []summary `json:"projects"`
}

type history struct {
	Jobs []portfolio.Job `json:"jobs"`
}

// New returns a stateless handler: every request stands alone, so any instance can answer it.
func New(tools *toolbox.Toolbox) http.Handler {
	name := tools.Content(portfolio.English).Profile.Name
	server := mcp.NewServer(&mcp.Implementation{Name: "portafolio-pi", Title: "Portfolio of " + name, Version: "1.0.0"},
		&mcp.ServerOptions{Instructions: "Facts about the work of " + name + ". Projects list their limitations next to their results; report both. If something is not listed, say that the portfolio does not mention it."})

	add(server, "list_projects", "List projects", "List all projects with their IDs, dates and technologies.",
		func(in language) (projectList, error) {
			out := projectList{Projects: []summary{}}
			for _, p := range tools.Content(in.lang()).Projects {
				out.Projects = append(out.Projects, summary{p.ID, p.Title, p.Date, p.Tags})
			}
			return out, nil
		})
	add(server, "read_project", "Read a project", "Read one project in full: description, measured results, limitations and link.",
		func(in projectInput) (portfolio.Project, error) { return tools.Project(in.lang(), in.ID) })
	add(server, "look_up_skills", "Look up skills", "Years of experience for the named skills, and which of them are not listed.",
		func(in skillsInput) (toolbox.SkillResult, error) { return tools.Skills(in.lang(), in.Names), nil })
	add(server, "read_experience", "Read work history", "Read the work history: years, roles and employers.",
		func(in language) (history, error) { return history{tools.Experience(in.lang())}, nil })
	add(server, "read_contact", "Read profile and contact", "Read the profile: summary, availability, location, spoken languages, contact form, CV and links.",
		func(in language) (toolbox.Contact, error) { return tools.Contact(in.lang()), nil })

	return mcp.NewStreamableHTTPHandler(func(*http.Request) *mcp.Server { return server },
		&mcp.StreamableHTTPOptions{Stateless: true, JSONResponse: true, DisableLocalhostProtection: true})
}

func add[In, Out any](server *mcp.Server, name, title, description string, run func(In) (Out, error)) {
	closed := false
	mcp.AddTool(server, &mcp.Tool{
		Name: name, Description: description,
		Annotations: &mcp.ToolAnnotations{Title: title, ReadOnlyHint: true, IdempotentHint: true, OpenWorldHint: &closed},
	}, func(_ context.Context, _ *mcp.CallToolRequest, in In) (*mcp.CallToolResult, Out, error) {
		out, err := run(in)
		return nil, out, err
	})
}
