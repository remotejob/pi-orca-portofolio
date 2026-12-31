import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "@/lib/i18n";

export interface Portfolio {
  profile: {
    name: string;
    role: string;
    lead: string;
    summary: string;
    availability: string;
    languages: string;
    links: { label: string; text: string; url: string }[];
  };
  projects: {
    id: string;
    title: string;
    date: string;
    description: string;
    tags: string[];
    results: string[];
    limitations: string[];
    url: string;
  }[];
  jobs: { years: string; role: string; place: string; work: string }[];
  skills: { group: string; items: { name: string; years: number }[] }[];
}

// Read at build time. The Go API embeds the same files, so the site and the API cannot disagree.
// Both files list the same items in the same order; only the text differs.
function read(file: string): Portfolio {
  return JSON.parse(readFileSync(join(process.cwd(), "../backend/internal/portfolio", file), "utf8"));
}

export const portfolios: Record<Locale, Portfolio> = {
  ru: read("portfolio.ru.json"),
  en: read("portfolio.json"),
};
