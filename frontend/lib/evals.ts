import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Dictionary } from "@/lib/i18n";

type Category = keyof Dictionary["inside"]["categories"];
interface Report {
  date: string;
  results: { id: string; category: Category; passed: boolean }[];
}

// Written by evals/run.mjs --save.
const report: Report = JSON.parse(readFileSync(join(process.cwd(), "../evals/results.json"), "utf8"));

export const evals = {
  date: report.date,
  passed: report.results.filter((r) => r.passed).length,
  total: report.results.length,
  categories: [...new Set(report.results.map((r) => r.category))].map((category) => ({
    category,
    results: report.results.filter((r) => r.category === category),
  })),
};
