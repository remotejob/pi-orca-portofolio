import { portfolios } from "@/lib/portfolio";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

/** A plain summary for AI assistants that read the site, see llmstxt.org. */
export function GET(): Response {
  const { profile, projects } = portfolios.en;
  return new Response(`# ${profile.name}, ${profile.role}

> ${profile.lead} ${profile.availability}

${profile.summary}

For structured facts, connect to the MCP server at ${SITE}/mcp (Streamable HTTP, no sign-in, read-only).

## Pages

- [Russian](${SITE}/): the default language
- [English](${SITE}/en/): the same content

## Projects

${projects.map((p) => `- [${p.title}](${p.url}): ${p.description} Limitations: ${p.limitations.join(" ")}`).join("\n")}

## Contact

${profile.links.map((link) => `- [${link.label}](${link.url})`).join("\n")}
`);
}
