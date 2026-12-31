"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ask } from "@/lib/ask";
import type { Dictionary } from "@/lib/i18n";
import { unbroken } from "@/lib/unbroken";

type State =
  | { status: "idle" }
  | { status: "loading"; question: string }
  | { status: "done"; question: string; answer: string }
  | { status: "error"; question: string; message: string };

export function AskPanel({ text }: { text: Dictionary["ask"] }) {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const field = useRef<HTMLTextAreaElement>(null);
  const loading = state.status === "loading";

  async function send(input: string) {
    const asked = input.trim();
    if (!asked || loading) return;
    setQuestion(asked);
    setState({ status: "loading", question: asked });
    const result = await ask(asked, text.errors);
    setState(
      "answer" in result
        ? { status: "done", question: asked, answer: result.answer }
        : { status: "error", question: asked, message: result.error },
    );
  }

  function onExample(event: MouseEvent, example: string) {
    // The examples disappear, so focus moves to the field. Not after a tap on a touch
    // screen, where that would open the keyboard; detail is 0 for a key press.
    if (event.detail === 0 || !matchMedia("(pointer: coarse)").matches) field.current?.focus();
    void send(example);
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
    <div className="min-w-0 rounded-xl bg-panel p-5 text-panel-foreground sm:p-7">
      <h2 className="text-2xl font-bold">
        <label htmlFor="question">{text.title}</label>
      </h2>
      <p className="mt-1 text-panel-muted">{text.note}</p>

      <form onSubmit={onSubmit} className="mt-5 grid gap-3">
        <Textarea
          ref={field}
          id="question"
          name="question"
          value={question}
          maxLength={500}
          placeholder={text.placeholder}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <Button type="submit" disabled={loading} className="justify-self-start">
          {loading ? text.waiting : text.submit}
          {loading ? <LoaderCircle aria-hidden className="motion-safe:animate-spin" /> : <ArrowRight aria-hidden />}
        </Button>
      </form>

      <div aria-live="polite" className="mt-5">
        {state.status === "loading" && (
          <p className="text-panel-muted">{text.slowStart}</p>
        )}
        {state.status === "done" && (
          <div className="border-t-2 border-panel-raised pt-4">
            <p className="font-semibold text-accent">{state.question}</p>
            <p className="mt-2 text-lg break-words whitespace-pre-line">{unbroken(state.answer)}</p>
          </div>
        )}
        {state.status === "error" && (
          <p className="rounded-md bg-card px-4 py-3 font-medium text-destructive">{state.message}</p>
        )}
      </div>

      {state.status === "idle" && (
        <ul className="flex flex-wrap gap-2" aria-label={text.examplesLabel}>
          {text.examples.map((example) => (
            <li key={example}>
              <Button variant="quiet" size="sm" onClick={(event) => onExample(event, example)}>
                {example}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-sm text-panel-muted">
        {text.privacy}
      </p>
    </div>
  );
}
