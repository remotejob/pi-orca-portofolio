# Portafolio‑PI

**Tagline:** A project‑oriented portfolio showcasing AI engineering, DevOps, and backend expertise for potential employers.

> **Status (2027‑01‑01):** the first version is live at <https://bazukin.dev>. Search engines may index it. See [DESIGN.md](DESIGN.md) for how it is built.

---

## 1. Product Overview
- **Name:** `portafolio-pi`
- **Purpose:** Provide a clean, simple web site that demonstrates my technical abilities (AI engineering, DevOps, backend) to hiring managers and recruiters.
- **Target Audience:** Hiring teams and technical recruiters looking for candidates with AI, Go backend, and DevOps skillsets.

---

## 2. Target Market
| Aspect | Detail |
|--------|--------|
| **Primary Users** | Potential employers / hiring managers in AI, DevOps, and backend domains |
| **Industry / Vertical** | AI Engineering, Cloud‑native services |
| **Key Pain Points Addressed** | • Need a quick, concrete view of a candidate’s real‑world projects<br>• Desire for a modern, performant site that demonstrates up‑to‑date web tech<br>• Requirement to see both frontend and backend capabilities, plus cloud deployment experience |

---

## 3. Core Value Proposition
- **Simplicity + Depth:** A minimalistic site that still reveals a full‑stack implementation (frontend + Go backend).
- **Advanced Web Technology:** Utilises modern frontend tooling (e.g., Next.js with shadcn/ui, TypeScript) coupled with a performant Go API.
- **Cloudflare Deployment:** Hosted on Cloudflare Workers and Containers, showcasing cloud‑native deployment experience.

### Top 3 Benefits
1. **Instant Technical Credibility** – Live demo of AI‑related projects and backend services.
2. **Showcase of Cloud‑Native Skills** – End‑to‑end deployment on Cloudflare Workers and Containers.
3. **Easy Navigation for Recruiters** – Clean UI, protocol‑type navigation, and clear project references.

---

## 4. Main Features & Capabilities
| Feature | Description | User Value | Status |
|---------|-------------|------------|--------|
| Simple, protocol‑type navigation | Minimalist page flow focusing on project highlights | Recruiters find the most relevant info fast | Live |
| Frontend built with modern web stack | Next.js (app router) + TypeScript + shadcn/ui (Tailwind), responsive design | Demonstrates up‑to‑date front‑end skills | Live |
| Two languages | Russian by default at `/`, English at `/en/`, with a visible switch | Recruiters read the site in their own language | Live |
| Go backend API | Project data, the agent, the vacancy check and an MCP server | Shows backend and Go proficiency | Live |
| Agent | Answers questions about the work, shows its lookups and cites them | Recruiters get a checkable answer fast | Live |
| Vacancy check | Each requirement of a job description with evidence, or as a gap | Shows the fit for one specific job, honestly | Live |
| MCP server | The portfolio as tools for other AI assistants | Shows AI integration skills in use | Live |
| Public test results | 24 questions with fixed rules, results on the page | Shows how the agent is checked | Live |
| Contact form & CV | Bilingual `/contact` and `/en/contact` form forwarded via Cloudflare Email Service, plus hosted Russian CV PDF | Recruiters can reach out directly or download the CV | Live |
| Cloudflare deployment | Static site and API container behind one Cloudflare Worker | Validates cloud‑native and DevOps expertise | Live, deployed manually |
| Project showcase sections | AI engineering demos, DevOps pipelines, code samples | Provides concrete evidence of capability | Live: five projects with results and limitations |

---

## 5. Technical Overview
- **Platform:** Web (static site + containerised API), see the [architecture diagram](architecture.png)
- **Frontend:** Next.js (app router) + TypeScript + shadcn/ui – responsive, SEO‑friendly
- **Backend:** Go (`net/http`) – JSON API, agent and MCP server
- **Deployment:** one Cloudflare Worker with a container – manual, see [deploy/README.md](../deploy/README.md)
- **Integrations:** GitHub for source control, Cloudflare Workers AI for the agent and the vacancy check, Cloudflare Email Service for contact form forwarding

---

## 6. Business Model & Go‑to‑Market
- **Revenue Model:** None – personal portfolio aimed at securing employment.
- **Distribution Channels:** Public URL (<https://bazukin.dev>), shared on LinkedIn, GitHub, résumé, and recruiter outreach.
- **Pricing:** Free – open to anyone.

---

## 7. Competitive Landscape
| Competitor | Differentiator |
|------------|----------------|
| Personal GitHub README | Live, interactive site with backend API instead of static markdown |
| LinkedIn profile | Focused on technical depth, cloud‑native deployment evidence |
| Generic portfolio templates | Custom Go backend and Cloudflare edge deployment showcase unique DevOps skillset |

---

## 8. Roadmap & Milestones
The original targets (Nov 2024 – Feb 2025) have passed, and new dates have not been set.

| Stage | Milestone | Status |
|-------|-----------|--------|
| **Current** | MVP with basic navigation, Next.js frontend, Go API and Cloudflare deployment | Done |
| **Next** | Connect the AI demo endpoint to a model | Done |
| **Next** | Agent with visible lookups, vacancy check, MCP server and evals | Done |
| **Later** | CI/CD pipeline with automated tests and preview deployments | Not started |
| **Future** | Analytics dashboard (visits, source) to measure recruiter interest | Not started |

---

## 9. Success Metrics
- **Recruiter engagement:** Number of interview invitations / contacts per month.
- **Site traffic:** Unique visitors, average session duration.
- **Technical validation:** Deployment success rate.

---

## 10. Risks & Challenges
| Risk | Mitigation |
|------|------------|
| Time constraints while building both frontend and backend | Use shadcn/ui components and keep the Go API small |
| Maintaining the Cloudflare deployment | Keep the deployment script simple; automate linting and tests |
| Keeping the portfolio up‑to‑date with new projects | Adopt a modular design where each project is a separate JSON entry that can be added easily |

---

*Portafolio‑PI is a living showcase – continuously updated as I acquire new AI, DevOps, and backend achievements.*
