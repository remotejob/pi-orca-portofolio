import { ArrowUpRight, Download } from "lucide-react";
import { AgentPanel } from "@/components/agent-panel";
import { MatchPanel } from "@/components/match-panel";
import { Stop } from "@/components/stop";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/portrait.webp";
import { evals } from "@/lib/evals";
import { dictionaries, fill, LANGUAGES, type Locale } from "@/lib/i18n";
import { portfolios } from "@/lib/portfolio";
import { SITE } from "@/lib/site";
import { unbroken } from "@/lib/unbroken";

const SECTIONS = ["match", "projects", "experience", "skills", "inside", "contact"] as const;
const REPOSITORY = "https://github.com/remotejob/pi-orca-portofolio";

export function HomePage({ locale }: { locale: Locale }) {
  const { profile, projects, jobs, skills } = portfolios[locale];
  const t = dictionaries[locale];
  // Labels are translated, so these two are known by their place: always first in the file.
  const [contact, cv, ...accounts] = profile.links;
  const sources = { ...t.sources, ...Object.fromEntries(projects.map((project) => [project.id, project.title])) };
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    description: profile.lead,
    url: SITE,
    sameAs: accounts.map((link) => link.url),
    knowsAbout: skills.flatMap((group) => group.items.map((item) => item.name)),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-3 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus-visible:outline-white"
      >
        {t.skipLink}
      </a>

      <div className="bg-deep text-white">
        <header className="track flex flex-wrap gap-x-10 gap-y-1 pt-5 sm:justify-end sm:text-lg">
          <nav aria-label={t.menuLabel} className="flex flex-wrap gap-x-3 gap-y-1 sm:gap-x-7">
            {SECTIONS.map((id) => (
              <a key={id} href={`#${id}`} className="py-2 hover:underline">
                {t.menu[id]}
              </a>
            ))}
          </nav>
          <nav aria-label={t.languageLabel} className="flex gap-x-5">
            {LANGUAGES.map((language) => (
              <a
                key={language.locale}
                href={language.path}
                lang={language.locale}
                hrefLang={language.locale}
                aria-current={language.locale === locale ? "page" : undefined}
                className="py-2 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-3"
              >
                {language.short}
                <span className="sr-only"> {language.name}</span>
              </a>
            ))}
          </nav>
        </header>
        <div className="track [--first-stop:3.5rem] sm:[--first-stop:5.5rem]">
          <div aria-hidden className="line line-start" />
          <main id="main" className="grid gap-12 pt-12 pb-16 sm:pt-20 sm:pb-24 lg:grid-cols-[1fr_minmax(0,31rem)] lg:gap-14">
            <div>
              <h1 className="station text-[clamp(2.5rem,12.5vw,3rem)] font-bold tracking-tight sm:text-7xl">{profile.name}</h1>
              <p className="mt-4 text-2xl font-semibold text-accent sm:text-3xl">{unbroken(profile.role)}</p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <img
                  src={portrait.src}
                  width={portrait.width}
                  height={portrait.height}
                  alt={t.portraitAlt}
                  className="h-auto w-28 rounded-md sm:w-44"
                />
                <p className="max-w-[34ch] flex-1 basis-44 text-2xl leading-snug sm:text-[1.75rem]">{unbroken(profile.lead)}</p>
              </div>
              <p className="mt-5 max-w-[60ch] text-lg text-panel-muted">{unbroken(profile.summary)}</p>
              <p className="mt-5 max-w-[60ch] text-lg font-semibold">{profile.availability}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild>
                  <a href={contact.url}>
                    {t.getInTouch} <ArrowUpRight aria-hidden />
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a href={cv.url}>
                    {t.cv} ({cv.text}) <Download aria-hidden />
                  </a>
                </Button>
              </div>
            </div>
            <AgentPanel
              locale={locale}
              text={t.agent}
              errors={t.errors}
              sources={sources}
              addresses={[...profile.links, ...projects].map((item) => item.url)}
            />
          </main>
        </div>
      </div>

      <Stop id="match" title={t.match.title}>
        <MatchPanel locale={locale} text={t.match} errors={t.errors} sources={sources} />
      </Stop>

      <Stop id="projects" title={t.menu.projects}>
        <ul className="divide-y-2 divide-border border-y-2 border-border">
          {projects.map((project) => (
            <li key={project.id} id={project.id} className="found grid gap-x-10 gap-y-5 py-8 lg:grid-cols-[19rem_1fr]">
              <div>
                <h3 className="text-2xl font-bold">
                  <a
                    href={project.url}
                    className="underline decoration-accent decoration-3 hover:decoration-foreground"
                  >
                    {unbroken(project.title)}
                  </a>
                </h3>
                <p className="mt-3 text-muted-foreground">
                  {project.date}
                  <br />
                  {unbroken(project.tags.join(", "))}
                </p>
              </div>
              <div className="max-w-[70ch]">
                <p className="text-lg">{unbroken(project.description)}</p>
                <div className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2">
                  <Points title={t.results} items={project.results} />
                  <Points title={t.limitations} items={project.limitations} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Stop>

      <Stop id="experience" title={t.menu.experience}>
        <ol className="grid gap-7">
          {jobs.map((job) => (
            <li key={job.years} className="grid gap-x-10 gap-y-1 sm:grid-cols-[12rem_1fr]">
              <p className="text-2xl leading-tight font-bold">{job.years}</p>
              <div>
                <h3 className="text-xl font-semibold">{unbroken(job.role)}</h3>
                {job.place && <p>{job.place}</p>}
                {job.work && <p className="text-muted-foreground">{unbroken(job.work)}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Stop>

      <Stop id="skills" title={t.skillsTitle}>
        <div className="columns-1 gap-x-14 sm:columns-2 lg:columns-3">
          {skills.map((group) => (
            <div key={group.group} className="mb-10 break-inside-avoid">
              <h3 className="text-xl font-semibold">{unbroken(group.group)}</h3>
              <dl className="mt-3">
                {group.items.map((item) => (
                  <div key={item.name} className="flex justify-between gap-4 border-b border-border py-1.5">
                    <dt>{unbroken(item.name)}</dt>
                    <dd className="font-semibold">{item.years}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-10 text-lg">
          <span className="font-semibold">{t.languages}</span> {profile.languages}
        </p>
      </Stop>

      <Stop id="inside" title={t.inside.title}>
        <ol className="grid gap-x-10 gap-y-6 md:grid-cols-3">
          {t.inside.steps.map((step) => (
            <li key={step.name}>
              <h3 className="text-2xl font-bold">{step.name}</h3>
              <p className="mt-2">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[70ch] text-muted-foreground">{t.inside.reason}</p>

        <div className="mt-12 grid gap-x-14 gap-y-12 lg:grid-cols-2">
          <div>
            <h3 className="text-2xl font-bold">{t.inside.testsTitle}</h3>
            <p className="mt-3">
              {fill(t.inside.testsLead, {
                passed: evals.passed,
                total: evals.total,
                date: new Date(evals.date)
                  .toLocaleDateString(locale, { dateStyle: "long", timeZone: "UTC" })
                  .replace(/\sг\.$/, ""),
              })}
            </p>
            <dl className="mt-4">
              {evals.categories.map(({ category, results }) => (
                <div
                  key={category}
                  className="flex flex-wrap items-center justify-between gap-x-4 border-b border-border py-2"
                >
                  <dt>{t.inside.categories[category]}</dt>
                  <dd className="flex items-center gap-1.5 font-semibold">
                    {results.map((result) => (
                      <span
                        key={result.id}
                        aria-hidden
                        className={`verdict ${result.passed ? "verdict-strong" : "verdict-gap"}`}
                      />
                    ))}
                    <span className="ml-2">
                      {results.filter((result) => result.passed).length}/{results.length}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4">
              <a
                href={`${REPOSITORY}/tree/main/evals`}
                className="font-semibold underline decoration-accent decoration-2 hover:decoration-foreground"
              >
                {t.inside.testsLink}
              </a>
            </p>
          </div>
          <div className="min-w-0">
            <h3 className="text-2xl font-bold">{t.inside.mcpTitle}</h3>
            <p className="mt-3">{t.inside.mcpLead}</p>
            <pre className="mt-4 rounded-md bg-deep p-4 text-sm break-words whitespace-pre-wrap text-white">
              <code>{`${SITE}/mcp\n\nclaude mcp add --transport http bazukin ${SITE}/mcp`}</code>
            </pre>
          </div>
        </div>
      </Stop>

      <Stop id="contact" title={t.menu.contact} className="bg-deep text-white" last>
        <p className="max-w-[45ch] text-2xl leading-snug">{profile.availability} {t.writeIn}</p>
        <ul className="mt-8 grid gap-x-10 gap-y-4 text-lg sm:grid-cols-2 lg:grid-cols-3">
          {profile.links.map((link) => (
            <li key={link.url}>
              <p className="text-panel-muted">{link.label}</p>
              <a href={link.url} className="font-semibold underline decoration-accent decoration-2 hover:decoration-white">
                {link.text}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-14 max-w-[65ch] text-panel-muted">
          {t.about}{" "}
          <a href={REPOSITORY} className="text-white underline">
            {t.source}
          </a>
          .
        </p>
      </Stop>
    </>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="font-semibold">{title}</h4>
      <ul className="mt-1 grid gap-1.5 text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{unbroken(item)}</li>
        ))}
      </ul>
    </div>
  );
}
