"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ask } from "@/lib/ask";

const EXAMPLES = [
  "What did the RX 570 test show?",
  "How much Kubernetes experience?",
  "What are the weak points of the Go agent?",
];

type State =
  | { status: "idle" }
  | { status: "loading"; question: string }
  | { status: "done"; question: string; answer: string }
  | { status: "error"; question: string; message: string };

export function AskPanel() {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const loading = state.status === "loading";

  async function send(text: string) {
    const asked = text.trim();
    if (!asked || loading) return;
    setQuestion(asked);
    setState({ status: "loading", question: asked });
    const result = await ask(asked);
    setState(
      "answer" in result
        ? { status: "done", question: asked, answer: result.answer }
        : { status: "error", question: asked, message: result.error },
    );
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(question);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send(question);
    }
  }

  return (
    <div className="rounded-xl bg-panel p-5 text-panel-foreground sm:p-7">
      <h2 className="text-2xl font-bold">
        <label htmlFor="question">Ask about my work</label>
      </h2>
      <p className="mt-1 text-panel-muted">A language model answers from the facts on this page.</p>

      <form onSubmit={onSubmit} className="mt-5 grid gap-3">
        <Textarea
          id="question"
          name="question"
          value={question}
          maxLength={500}
          placeholder="Your question"
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <Button type="submit" disabled={loading} className="justify-self-start">
          {loading ? "Waiting for the answer" : "Ask"}
          {loading ? <LoaderCircle aria-hidden className="motion-safe:animate-spin" /> : <ArrowRight aria-hidden />}
        </Button>
      </form>

      <div aria-live="polite" className="mt-5">
        {state.status === "loading" && (
          <p className="text-panel-muted">The first question can take several seconds while the server starts.</p>
        )}
        {state.status === "done" && (
          <div className="border-t-2 border-panel-raised pt-4">
            <p className="font-semibold text-accent">{state.question}</p>
            <p className="mt-2 text-lg break-words whitespace-pre-line">{state.answer}</p>
          </div>
        )}
        {state.status === "error" && (
          <p className="rounded-md bg-card px-4 py-3 font-medium text-destructive">{state.message}</p>
        )}
      </div>

      {state.status === "idle" && (
        <ul className="flex flex-wrap gap-2" aria-label="Example questions">
          {EXAMPLES.map((example) => (
            <li key={example}>
              <Button variant="quiet" size="sm" onClick={() => void send(example)}>
                {example}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-sm text-panel-muted">
        Answers can be wrong. Questions are processed by Cloudflare Workers AI, so leave out personal data.
      </p>
    </div>
  );
}
