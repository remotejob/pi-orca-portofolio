"use client";

import { ArrowRight, RotateCcw, Square } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { errorText, postForEvents } from "@/lib/events";
import { fill, years, type Dictionary, type Locale } from "@/lib/i18n";
import { unbroken } from "@/lib/unbroken";

type Verdict = "strong" | "partial" | "gap";
interface Item {
  requirement: string;
  verdict: Verdict;
  reason: string;
  skills: { name: string; years: number }[];
  sources: string[];
}
const LINK = "font-semibold underline decoration-accent decoration-2 hover:decoration-foreground";

export function MatchPanel({
  locale,
  text,
  errors,
  sources,
}: {
  locale: Locale;
  text: Dictionary["match"];
  errors: Dictionary["errors"];
  sources: Record<string, string>;
}) {
  const [vacancy, setVacancy] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [error, setError] = useState<string>();
  const request = useRef<AbortController>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "running") return;
    const length = [...vacancy.trim()].length;
    setItems([]);
    if (length < 40 || length > 6000) {
      setStatus("idle");
      setError(errors.invalidVacancy);
      return;
    }
    setError(undefined);
    setStatus("running");
    const controller = new AbortController();
    request.current = controller;
    try {
      await postForEvents("/api/match", { vacancy, lang: locale }, controller.signal, (name, data) => {
        if (name === "item") setItems((all) => [...all, data as Item]);
      });
      setStatus("done");
    } catch (failure) {
      setStatus("idle");
      if (!controller.signal.aborted) setError(errorText(failure, errors, errors.invalidVacancy));
    }
  }

  const count = (verdict: Verdict) => items.filter((item) => item.verdict === verdict).length;
  const canReset = Boolean(vacancy || items.length > 0 || error || status !== "idle");

  function onReset() {
    request.current?.abort();
    setVacancy("");
    setItems([]);
    setError(undefined);
    setStatus("idle");
    field.current?.focus();
  }

  return (
    <div>
      <p className="max-w-[60ch] text-lg">{text.lead}</p>
      <form onSubmit={onSubmit} className="mt-6 max-w-[52rem]">
        <label htmlFor="vacancy" className="font-semibold">
          {text.label}
        </label>
        <Textarea
          ref={field}
          id="vacancy"
          value={vacancy}
          maxLength={6000}
          placeholder={text.placeholder}
          aria-invalid={error === errors.invalidVacancy || undefined}
          aria-describedby="vacancy-error"
          onChange={(event) => setVacancy(event.target.value)}
          className="mt-2 min-h-44 border-2 border-control"
        />
        <div className="mt-3 flex flex-wrap gap-3">
          {status === "running" ? (
            <Button key="stop" type="button" onClick={() => request.current?.abort()}>
              {text.stop} <Square aria-hidden />
            </Button>
          ) : (
            <Button key="submit" type="submit">
              {text.submit} <ArrowRight aria-hidden />
            </Button>
          )}
          {!vacancy && (
            <Button
              type="button"
              variant="outline"
              className="border-control text-foreground hover:bg-border"
              onClick={() => {
                setVacancy(text.exampleText);
                field.current?.focus();
              }}
            >
              {text.example}
            </Button>
          )}
          {canReset && (
            <Button
              type="button"
              variant="outline"
              className="border-control text-foreground hover:bg-border"
              onClick={onReset}
            >
              <RotateCcw aria-hidden />
              {text.reset}
            </Button>
          )}
        </div>
      </form>

      <div aria-live="polite" className="mt-6">
        <p id="vacancy-error" className="font-medium text-destructive empty:hidden">
          {error}
        </p>
        {status === "running" && items.length === 0 && <p className="text-muted-foreground">{text.waiting}</p>}
        {status === "done" && (
          <p className="text-xl font-semibold">
            {fill(text.summary, { strong: count("strong"), partial: count("partial"), gap: count("gap") })}
          </p>
        )}
      </div>

      {items.length > 0 && (
        <ol aria-label={text.result} className="mt-4 divide-y-2 divide-border border-y-2 border-border">
          {items.map((item, i) => (
            <li key={i} className="grid gap-x-8 gap-y-2 py-4 sm:grid-cols-[9rem_1fr]">
              <p className="flex items-center gap-2.5 self-start font-semibold">
                <span aria-hidden className={`verdict verdict-${item.verdict}`} />
                {text.verdicts[item.verdict]}
              </p>
              <div className="min-w-0">
                <h3 className="text-xl font-semibold">{unbroken(item.requirement)}</h3>
                <p className="mt-1 max-w-[70ch] text-muted-foreground">{unbroken(item.reason)}</p>
                {item.skills.length + item.sources.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                    {item.skills.map((skill) => (
                      <li key={skill.name}>
                        <a href="#skills" className={LINK}>
                          {unbroken(skill.name)}
                        </a>
                        , {years(skill.years, locale)}
                      </li>
                    ))}
                    {item.sources.map((id) => (
                      <li key={id}>
                        <a href={`#${id}`} className={LINK}>
                          {unbroken(sources[id] ?? id)}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-5 max-w-[70ch] text-sm text-muted-foreground">{text.note}</p>
    </div>
  );
}
