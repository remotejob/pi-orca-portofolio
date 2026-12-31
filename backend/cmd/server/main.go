package main

import (
    "encoding/json"
    "log"
    "net/http"
    "os"
)

type Project struct {
    ID          string   `json:"id"`
    Title       string   `json:"title"`
    Description string   `json:"description"`
    Tags        []string `json:"tags"`
    URL         string   `json:"url"`
}

// sample data – replace with real data or KV store as needed
var projects = []Project{{
    ID:          "ai-chatbot",
    Title:       "AI Chatbot Demo",
    Description: "A small GPT‑style chatbot using OpenAI",
    Tags:        []string{"go", "openai", "nextjs"},
    URL:         "https://github.com/yourname/ai-chatbot",
}}

func projectsHandler(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(projects)
}

func aiDemoHandler(w http.ResponseWriter, r *http.Request) {
    // Simple echo stub – in real use, proxy to OpenAI using OPENAI_API_KEY
    var payload struct{ Prompt string `json:"prompt"` }
    if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
        http.Error(w, "bad request", http.StatusBadRequest)
        return
    }
    // Placeholder response
    resp := map[string]string{"response": "AI response to: " + payload.Prompt}
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(resp)
}

func main() {
    http.HandleFunc("/api/projects", projectsHandler)
    http.HandleFunc("/api/ai-demo", aiDemoHandler)

    port := os.Getenv("PORT")
    if port == "" {
        port = "8080"
    }
    log.Printf("Server listening on :%s", port)
    log.Fatal(http.ListenAndServe(":"+port, nil))
}
