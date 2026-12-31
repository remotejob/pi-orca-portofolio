# Portafolio‑PI

**Tagline:** A project‑oriented portfolio showcasing AI engineering, DevOps, and backend expertise for potential employers.

> **Status (2026‑12‑31):** early scaffold. The Go API runs with sample data; the site itself is not built or deployed yet. This document describes the intended product. See [DESIGN.md](DESIGN.md) for what is implemented.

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
- **Cloudflare Deployment:** Designed for Cloudflare Pages and Containers, showcasing cloud‑native deployment experience.

### Top 3 Benefits
1. **Instant Technical Credibility** – Live demo of AI‑related projects and backend services.
2. **Showcase of Cloud‑Native Skills** – End‑to‑end deployment on Cloudflare Pages and Containers.
3. **Easy Navigation for Recruiters** – Clean UI, protocol‑type navigation, and clear project references.

---

## 4. Main Features & Capabilities
| Feature | Description | User Value | Status |
|---------|-------------|------------|--------|
| Simple, protocol‑type navigation | Minimalist page flow focusing on project highlights | Recruiters find the most relevant info fast | Planned |
| Frontend built with modern web stack | Next.js (app router) + TypeScript + shadcn/ui (Tailwind), responsive design | Demonstrates up‑to‑date front‑end skills | Configuration only |
| Go backend API | RESTful endpoints serving project data, AI demo snippets | Shows backend and Go proficiency | Working with sample data; AI response stubbed |
| Cloudflare deployment | Frontend on Cloudflare Pages, API on Cloudflare Containers | Validates cloud‑native and DevOps expertise | In progress |
| Project showcase sections | AI engineering demos, DevOps pipelines, code samples | Provides concrete evidence of capability | Planned |

---

## 5. Technical Overview
- **Platform:** Web (static site + containerised API)
- **Frontend:** Next.js (app router) + TypeScript + shadcn/ui – responsive, SEO‑friendly
- **Backend:** Go (`net/http`) – serves JSON API & demo endpoints
- **Deployment:** Cloudflare Containers (API) + Cloudflare Pages (frontend) – manual, see [deploy/README.md](../deploy/README.md)
- **Integrations:** GitHub for source control. Planned: Cloudflare KV (optional) for data storage and an external AI API (e.g., OpenAI) for the demo

---

## 6. Business Model & Go‑to‑Market
- **Revenue Model:** None – personal portfolio aimed at securing employment.
- **Distribution Channels:** Public URL (to be assigned at first deployment), shared on LinkedIn, GitHub, résumé, and recruiter outreach.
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
| **Current** | MVP with basic navigation, Next.js frontend, Go API and Cloudflare deployment | In progress |
| **Next** | Connect the AI demo endpoint to a provider | Stub in place |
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
