import { ArrowUpRight, Download } from "lucide-react";
import { AskPanel } from "@/components/ask-panel";
import { Stop } from "@/components/stop";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/portrait.webp";
import { portfolio } from "@/lib/portfolio";

const { profile, projects, jobs, skills } = portfolio;
const contact = profile.links.find((link) => link.label === "Contact form")!;
const cv = profile.links.find((link) => link.label === "CV")!;

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-3 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <div className="bg-deep text-white">
        <header className="track">
          <nav aria-label="Main" className="flex flex-wrap gap-x-7 gap-y-1 pt-5 text-lg sm:justify-end">
            {["Projects", "Experience", "Skills", "Contact"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="py-2 hover:underline">
                {item}
              </a>
            ))}
          </nav>
        </header>
        <div className="track [--first-stop:3.5rem] sm:[--first-stop:5.5rem]">
          <div aria-hidden className="line line-start" />
          <main id="main" className="grid gap-12 pt-12 pb-16 sm:pt-20 sm:pb-24 lg:grid-cols-[1fr_26rem] lg:gap-16">
            <div>
              <h1 className="station text-5xl font-bold tracking-tight sm:text-7xl">{profile.name}</h1>
              <p className="mt-4 text-2xl font-semibold text-accent sm:text-3xl">{profile.role}</p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <img
                  src={portrait.src}
                  width={portrait.width}
                  height={portrait.height}
                  alt="Portrait in a navy shirt on a tree-lined city path"
                  className="h-auto w-28 rounded-md sm:w-44"
                />
                <p className="max-w-[34ch] flex-1 basis-44 text-2xl leading-snug sm:text-[1.75rem]">{profile.lead}</p>
              </div>
              <p className="mt-5 max-w-[60ch] text-lg text-panel-muted">{profile.summary}</p>
              <p className="mt-5 max-w-[60ch] text-lg font-semibold">{profile.availability}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild>
                  <a href={contact.url}>
                    Get in touch <ArrowUpRight aria-hidden />
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a href={cv.url}>
                    CV ({cv.text}) <Download aria-hidden />
                  </a>
                </Button>
              </div>
            </div>
            <AskPanel />
          </main>
        </div>
      </div>

      <Stop id="projects" title="Projects">
        <ul className="divide-y-2 divide-border border-y-2 border-border">
          {projects.map((project) => (
            <li key={project.id} className="grid gap-x-10 gap-y-5 py-8 lg:grid-cols-[19rem_1fr]">
              <div>
                <h3 className="text-2xl font-bold">
                  <a
                    href={project.url}
                    className="underline decoration-accent decoration-3 hover:decoration-foreground"
                  >
                    {project.title}
                  </a>
                </h3>
                <p className="mt-3 text-muted-foreground">
                  {project.date}
                  <br />
                  {project.tags.join(", ")}
                </p>
              </div>
              <div className="max-w-[70ch]">
                <p className="text-lg">{project.description}</p>
                <div className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2">
                  <Points title="Results" items={project.results} />
                  <Points title="Limitations" items={project.limitations} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Stop>

      <Stop id="experience" title="Experience">
        <ol className="grid gap-7">
          {jobs.map((job) => (
            <li key={job.years} className="grid gap-x-10 gap-y-1 sm:grid-cols-[12rem_1fr]">
              <p className="text-2xl leading-tight font-bold">{job.years}</p>
              <div>
                <h3 className="text-xl font-semibold">{job.role}</h3>
                {job.place && <p>{job.place}</p>}
                {job.work && <p className="text-muted-foreground">{job.work}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Stop>

      <Stop id="skills" title="Skills, in years">
        <div className="columns-1 gap-x-14 sm:columns-2 lg:columns-3">
          {skills.map((group) => (
            <div key={group.group} className="mb-10 break-inside-avoid">
              <h3 className="text-xl font-semibold">{group.group}</h3>
              <dl className="mt-3">
                {group.items.map((item) => (
                  <div key={item.name} className="flex justify-between gap-4 border-b border-border py-1.5">
                    <dt>{item.name}</dt>
                    <dd className="font-semibold">{item.years}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-10 text-lg">
          <span className="font-semibold">Languages:</span> {profile.languages}
        </p>
      </Stop>

      <Stop id="contact" title="Contact" className="bg-deep text-white" last>
        <p className="max-w-[45ch] text-2xl leading-snug">{profile.availability} Write in Russian or English.</p>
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
          This site is a Next.js page, a Cloudflare Worker and a Go API in a container.{" "}
          <a href="https://github.com/remotejob/pi-orca-portofolio" className="text-white underline">
            Read the source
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
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
