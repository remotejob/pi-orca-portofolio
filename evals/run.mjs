// Asks a running site every question in cases.json and grades the answers with fixed rules.
// Usage: node evals/run.mjs http://localhost:5173 [--save]
import { readFileSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const [base, flag] = process.argv.slice(2);
if (!base) throw new Error("Usage: node evals/run.mjs <address> [--save]");
const here = (name) => new URL(name, import.meta.url);
const cases = JSON.parse(readFileSync(here("cases.json"), "utf8"));
const CYRILLIC = /[а-яё]/i;
const MAX_WORDS = 130; // The agent is told 90; links and lists get some room.

async function ask(test) {
  const messages = [...(test.history ?? []), { role: "user", content: test.question }];
  for (;;) {
    const response = await fetch(new URL("/api/agent", base), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages }),
    });
    // The visitor limit applies to this script too. The daily limit has no Retry-After.
    if (response.status === 429 && response.headers.has("retry-after")) {
      await sleep(15_000);
      continue;
    }
    if (response.status === 429) throw new Error("The daily limit is used up; nothing was saved.");
    const events = [...(await response.text()).matchAll(/event: (\w+)\ndata: (.*)/g)].map((m) => [m[1], JSON.parse(m[2])]);
    const of = (type) => events.filter(([name]) => name === type).map(([, data]) => data);
    return {
      answer: of("text").map((e) => e.text).join(""),
      sources: of("step").flatMap((e) => e.sources ?? []),
      done: of("done")[0],
    };
  }
}

function grade(test, { answer, sources, done }) {
  if (!done) return ["no complete answer"];
  const problems = [];
  const cited = [...answer.matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1]);
  const text = answer.replace(/\[\[[^\]]*\]\]/g, "");
  for (const id of test.sources ?? []) {
    if (!sources.includes(id)) problems.push(`did not look up ${id}`);
    if (!cited.includes(id)) problems.push(`did not cite ${id}`);
  }
  for (const id of cited) if (!sources.includes(id)) problems.push(`cited ${id} without reading it`);
  for (const rule of test.all ?? []) if (!new RegExp(rule, "i").test(text)) problems.push(`missing /${rule}/`);
  for (const rule of test.none ?? []) if (new RegExp(rule, "i").test(text)) problems.push(`must not say /${rule}/`);
  if (CYRILLIC.test(test.question) !== CYRILLIC.test(text)) problems.push("wrong language");
  if (text.split(/\s+/).length > MAX_WORDS) problems.push("too long");
  return problems;
}

const results = [];
for (const test of cases) {
  const reply = await ask(test);
  const problems = grade(test, reply);
  results.push({ id: test.id, category: test.category, passed: problems.length === 0, ms: reply.done?.ms ?? null });
  console.log(`${problems.length ? "FAIL" : "ok  "} ${test.id}`);
  if (problems.length) console.log(`     ${problems.join("; ")}\n     ${reply.answer.replaceAll("\n", " ")}`);
}
const passed = results.filter((r) => r.passed).length;
console.log(`${passed} of ${results.length} passed`);
if (flag === "--save") {
  const report = { date: new Date().toISOString().slice(0, 10), model: "gemma-4-26b-a4b-it", results };
  writeFileSync(here("results.json"), JSON.stringify(report, null, 2) + "\n");
}
process.exitCode = passed === results.length ? 0 : 1;
