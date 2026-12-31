"use client";

import { ArrowRight, ArrowUp, RotateCcw, Square } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { errorText, postForEvents } from "@/lib/events";
import { fill, type Dictionary, type Locale } from "@/lib/i18n";
import { unbroken } from "@/lib/unbroken";
import { cn } from "@/lib/utils";

interface Step {
  tool: string;
  input?: { id?: string; names?: string[] };
  sources?: string[];
  failed?: boolean;
}
interface Totals {
  calls: number;
  ms: number;
  inputTokens?: number;
  outputTokens?: number;
}
interface Turn {
  question: string;
  steps: Step[];
  answer: string;
  status: "running" | "done" | "stopped" | "failed";
  totals?: Totals;
  error?: string;
}
/** Name of every source an answer may cite. The ID is also the anchor on this page. */
type Sources = Record<string, string>;

const MAX_TURNS_SENT = 5;

export function AgentPanel({
  locale,
  text,
  errors,
  sources,
  addresses,
}: {
  locale: Locale;
  text: Dictionary["agent"];
  errors: Dictionary["errors"];
  sources: Sources;
  /** Only addresses that start like this become links. */
  addresses: string[];
}) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [away, setAway] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController>(null);
  const running = turns.at(-1)?.status === "running";

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAway(!entry!.isIntersecting));
    observer.observe(panel.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    // Keeps the newest text in view inside the log, without moving the page.
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [turns]);

  async function send(input: string) {
    const asked = input.trim();
    if (!asked || running) return;
    const history = turns
      .filter((turn) => turn.status === "done")
      .slice(-MAX_TURNS_SENT)
      .flatMap((turn) => [
        { role: "user", content: turn.question },
        { role: "assistant", content: turn.answer.slice(0, 2000) },
      ]);
    const update = (change: (turn: Turn) => Partial<Turn>) =>
      setTurns((all) => all.map((turn, i) => (i === all.length - 1 ? { ...turn, ...change(turn) } : turn)));

    setQuestion("");
    setTurns((all) => [...all, { question: asked, steps: [], answer: "", status: "running" }]);
    const controller = new AbortController();
    request.current = controller;
    try {
      await postForEvents(
        "/api/agent",
        { messages: [...history, { role: "user", content: asked }] },
        controller.signal,
        (name, data) => {
          if (controller.signal.aborted) return;
          if (name === "step") update((turn) => ({ steps: [...turn.steps, data as Step] }));
          if (name === "text") update((turn) => ({ answer: turn.answer + (data as { text: string }).text }));
          if (name === "done") update(() => ({ status: "done", totals: data as Totals }));
        },
      );
    } catch (error) {
      // After "New conversation" there is no turn left to update.
      if (request.current !== controller) return;
      update(() =>
        controller.signal.aborted
          ? { status: "stopped" }
          : { status: "failed", error: errorText(error, errors, errors.invalid) },
      );
    }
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

  function reset() {
    const controller = request.current;
    request.current = null;
    controller?.abort();
    setTurns([]);
    field.current?.focus();
  }

  return (
    <div id="agent" ref={panel} className="min-w-0 scroll-mt-4 self-start rounded-xl bg-panel p-5 text-panel-foreground sm:p-7">
      <h2 className="text-2xl font-bold">
        <label htmlFor="question">{text.title}</label>
      </h2>
      <p className="mt-1 text-panel-muted">{text.note}</p>

      {turns.length > 0 && (
        <div
          ref={log}
          role="log"
          tabIndex={0}
          aria-label={text.title}
          className="mt-5 grid gap-7 border-y-2 border-panel-raised py-5 lg:max-h-[30rem] lg:overflow-y-auto lg:pr-3"
        >
          {turns.map((turn, i) => (
            <article key={i} className="min-w-0">
              <p className="font-semibold text-accent">{turn.question}</p>
              <Route turn={turn} text={text} sources={sources} />
              {turn.answer && (
                <p className="mt-3 text-lg break-words whitespace-pre-line">
                  <Answer turn={turn} sources={sources} addresses={addresses} />
                </p>
              )}
              {turn.status === "stopped" && <p className="mt-3 text-panel-muted">{text.stopped}</p>}
              {turn.error && (
                <p className="mt-3 rounded-md bg-card px-4 py-3 font-medium text-destructive">{turn.error}</p>
              )}
              {turn.totals && (
                <p className="mt-3 text-sm text-panel-muted">
                  {fill(text.meta, {
                    calls: turn.totals.calls,
                    seconds: (turn.totals.ms / 1000).toLocaleString(locale, { maximumFractionDigits: 1 }),
                    tokens: ((turn.totals.inputTokens ?? 0) + (turn.totals.outputTokens ?? 0)).toLocaleString(locale),
                  })}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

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
        <div className="flex flex-wrap gap-3">
          {running ? (
            <Button key="stop" type="button" onClick={() => request.current?.abort()}>
              {text.stop} <Square aria-hidden />
            </Button>
          ) : (
            <Button key="submit" type="submit">
              {text.submit} <ArrowRight aria-hidden />
            </Button>
          )}
          {turns.length > 0 && (
            <Button type="button" variant="outline" onClick={reset}>
              {text.reset} <RotateCcw aria-hidden />
            </Button>
          )}
        </div>
      </form>

      {turns.length === 0 && (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label={text.examplesLabel}>
          {text.examples.map((example) => (
            <li key={example}>
              <Button variant="quiet" size="sm" onClick={(event) => onExample(event, example)}>
                {example}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-sm text-panel-muted">{text.privacy}</p>

      {away && turns.length > 0 && (
        <Button asChild className="fixed right-4 bottom-4 z-10 shadow-[0_6px_20px_rgb(25_28_64/0.35)]">
          <a href="#agent">
            {text.back} <ArrowUp aria-hidden />
          </a>
        </Button>
      )}
    </div>
  );
}

/** The lookups as stops on a small line, like the page itself. */
function Route({ turn, text, sources }: { turn: Turn; text: Dictionary["agent"]; sources: Sources }) {
  const tools: Record<string, string> = text.tools;
  const waiting = turn.status === "running" && !turn.answer;
  if (!waiting && turn.steps.length === 0) return null;
  return (
    <ol aria-label={text.route} className="route mt-3">
      {turn.steps.map((step, i) => {
        const id = step.input?.id ?? "";
        const detail =
          step.tool === "read_project"
            ? (sources[id] ?? id)
            : step.tool === "look_up_skills"
              ? step.input?.names?.join(", ") || text.allSkills
              : undefined;
        return (
          <li key={i} className={cn("route-stop", step.failed && "text-panel-muted")}>
            {tools[step.tool] ?? step.tool}
            {detail && <>: {unbroken(detail)}</>}
            {step.failed && <> ({text.failed})</>}
          </li>
        );
      })}
      {waiting && <li className="route-now">{turn.steps.length ? text.writing : text.planning}</li>}
    </ol>
  );
}

const MARK = /(\[\[[^\]]*\]\]|https:\/\/[^\s<>()[\]]*[^\s<>()[\].,;:!?])/;

/**
 * Turns known addresses into links, and citations into the number of the stop where the agent read the fact.
 * A citation of something it did not read is dropped.
 */
function Answer({ turn, sources, addresses }: { turn: Turn; sources: Sources; addresses: string[] }): ReactNode {
  // While the text arrives, its end may be half a citation.
  const answer = turn.status === "running" ? turn.answer.replace(/\[\[?[^\]]*\]?$/, "") : turn.answer;
  return answer.split(MARK).map((part, i) => {
    if (i % 2 === 0) return <span key={i}>{unbroken(part)}</span>;
    if (part.startsWith("[[")) {
      const id = part.slice(2, -2);
      const stop = turn.steps.findIndex((step) => step.sources?.includes(id));
      if (stop < 0 || !sources[id]) return null;
      return (
        <a
          key={i}
          href={`#${id}`}
          title={sources[id]}
          aria-label={sources[id]}
          className="citation"
        >
          {stop + 1}
        </a>
      );
    }
    return addresses.some((address) => part.startsWith(address)) ? (
      <a key={i} href={part} className="underline decoration-accent decoration-2 hover:decoration-white">
        {part}
      </a>
    ) : (
      part
    );
  });
}
