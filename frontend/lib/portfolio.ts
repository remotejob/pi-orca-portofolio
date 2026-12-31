import { readFileSync } from "node:fs";
import { join } from "node:path";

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

// Read at build time. The Go API embeds the same file, so the site and the API cannot disagree.
export const portfolio: Portfolio = JSON.parse(
  readFileSync(join(process.cwd(), "../backend/internal/portfolio/portfolio.json"), "utf8"),
);
