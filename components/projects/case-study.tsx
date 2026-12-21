import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { publicAssetExists } from "@/lib/assets";
import { cn } from "@/lib/utils";
import type { Project, ProjectLink } from "@/types/project";
import { ProjectGallery } from "./project-gallery";
import { ProjectPagination } from "./project-pagination";
import { ProjectCover } from "./project-preview";

type CaseSection = { id: string; title: string; content: ReactNode; wide?: boolean };

const pad = (value: number) => String(value).padStart(2, "0");
const numberWords = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

function Prose({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className="text-body-lg max-w-[58ch] space-y-5">
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
  );
}

function projectLinks({ repositoryUrl, demoUrl, links = [] }: Project): ProjectLink[] {
  return [
    ...(repositoryUrl
      ? [{ label: repositoryUrl.includes("github.com") ? "GitHub repository" : "Repository", href: repositoryUrl }]
      : []),
    ...(demoUrl ? [{ label: "Live demo", href: demoUrl }] : []),
    ...links,
  ];
}

function TechnologyStack({ project }: { project: Project }) {
  const groups = [
    { label: "Technologies", items: project.technologies },
    { label: "Tools", items: project.tools },
    { label: "Methods", items: project.methodologies },
  ].filter((group): group is { label: string; items: readonly string[] } => !!group.items?.length);

  return (
    <dl className="max-w-[68ch] border-b border-border">
      {groups.map(({ label, items }) => (
        <div key={label} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
          <dt className="text-meta text-muted-foreground sm:pt-1">{label}</dt>
          <dd>{items.join(" / ")}</dd>
        </div>
      ))}
    </dl>
  );
}

function KeyFeatures({ project }: { project: Project }) {
  const { keyFeatures = [], teamSize, contribution } = project;
  // Without a confirmed personal contribution, features are credited to the team.
  const teamNote = teamSize && teamSize > 1 && !contribution?.length
    ? `Built by the ${numberWords[teamSize] ?? teamSize}-person team.`
    : undefined;

  return (
    <div className="max-w-[68ch]">
      {teamNote && <p className="mb-4 text-sm text-muted-foreground">{teamNote}</p>}
      <ul className="border-b border-border">
        {keyFeatures.map(({ title, description }) => (
          <li key={title} className="border-t border-border py-4">
            <p className="font-medium">{title}</p>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Challenges({ project }: { project: Project }) {
  return (
    <ul className="max-w-[68ch] border-b border-border">
      {project.challenges?.map(({ challenge, solution }) => (
        <li key={challenge} className="border-t border-border py-4">
          <p>{challenge}</p>
          {solution && (
            <p className="mt-2 text-muted-foreground">
              <span className="text-meta mr-2 text-accent">Solution</span>
              {solution}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function caseSections(project: Project): CaseSection[] {
  const { overview, problem, approach, contribution, developmentProcess, keyFeatures,
    challenges, outcome, lessonsLearned } = project;
  const gallery = project.gallery?.filter(({ src }) => publicAssetExists(src)) ?? [];
  const hasStack = !!(project.technologies?.length || project.tools?.length || project.methodologies?.length);
  const solved = challenges?.some(({ solution }) => solution);

  const sections: (CaseSection | false | undefined)[] = [
    !!overview?.length && { id: "overview", title: "Overview", content: <Prose paragraphs={overview} /> },
    !!problem?.length && { id: "problem", title: "The problem", content: <Prose paragraphs={problem} /> },
    !!approach?.length && { id: "approach", title: "Approach", content: <Prose paragraphs={approach} /> },
    !!contribution?.length && {
      id: "contribution", title: "My contribution", content: <Prose paragraphs={contribution} />,
    },
    !!developmentProcess?.length && {
      id: "process", title: "Development process", content: <Prose paragraphs={developmentProcess} />,
    },
    hasStack && { id: "stack", title: "Technology stack", content: <TechnologyStack project={project} /> },
    !!keyFeatures?.length && { id: "features", title: "Key features", content: <KeyFeatures project={project} /> },
    !!challenges?.length && {
      id: "challenges",
      title: solved ? "Challenges and solutions" : "Challenges",
      content: <Challenges project={project} />,
    },
    !!gallery.length && {
      id: "gallery", title: "Project gallery", content: <ProjectGallery images={gallery} />, wide: true,
    },
    !!outcome?.length && { id: "outcome", title: "Outcome", content: <Prose paragraphs={outcome} /> },
    !!lessonsLearned?.length && {
      id: "lessons", title: "What I learned", content: <Prose paragraphs={lessonsLearned} />,
    },
  ];
  return sections.filter((section): section is CaseSection => !!section);
}

function ProjectHeader({ project }: { project: Project }) {
  const { id, title, category, year, shortDescription, projectType, role, teamSize, status } = project;
  const links = projectLinks(project);
  const details = [
    { label: "Type", value: projectType },
    { label: "Year", value: year },
    { label: "Role", value: role },
    { label: "Team", value: teamSize && (teamSize === 1 ? "Individual" : `${teamSize} people`) },
    { label: "Status", value: status },
  ].filter(({ value }) => value);

  return (
    <header className="pt-6 md:pt-10">
      <Link href="/projects" className="site-link group inline-flex min-h-11 items-center gap-2 text-sm font-medium">
        <ArrowLeft
          aria-hidden="true"
          size={16}
          className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
        />
        Back to all projects
      </Link>
      <div className="mt-10 grid gap-10 md:mt-16 lg:grid-cols-[2fr_1fr] lg:items-end lg:gap-16">
        <div className="min-w-0">
          <p className="text-meta text-accent">
            {pad(id)} / {category}
            {year && <> / {year}</>}
          </p>
          <h1 id="project-title" className="mt-4 text-display tracking-[-0.05em]">
            <TextReveal>{title}</TextReveal>
          </h1>
          <FadeIn distance={8} delay={150} className="mt-6">
            <p className="text-body-lg max-w-[48ch]">{shortDescription}</p>
          </FadeIn>
        </div>
        {details.length > 0 && (
          <StaggerReveal
            as="dl"
            distance={8}
            delay={200}
            className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-5 text-sm sm:grid-cols-3 lg:grid-cols-1"
          >
            {details.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-meta text-muted-foreground">{label}</dt>
                <dd className="mt-1">{value}</dd>
              </div>
            ))}
          </StaggerReveal>
        )}
      </div>
      {links.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-x-8">
          {links.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="site-link group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent"
              >
                {label}
                <span className="sr-only">(opens in a new tab)</span>
                <ArrowUpRight
                  aria-hidden="true"
                  size={16}
                  className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

export function CaseStudy({ project }: { project: Project }) {
  const sections = caseSections(project);

  return (
    <article aria-labelledby="project-title">
      <ProjectHeader project={project} />
      <FadeIn duration={600} distance={16} className="mt-12 md:mt-16">
        <ProjectCover project={project} variant="hero" />
      </FadeIn>
      <div className="mt-12 md:mt-16">
        {sections.map(({ id, title, content, wide }, index) => (
          <section
            key={id}
            aria-labelledby={`${id}-title`}
            className={cn(
              "grid gap-5 border-t border-border py-10 md:gap-12 md:py-14 lg:py-16",
              !wide && "md:grid-cols-[1fr_2fr]",
            )}
          >
            <div>
              <p className="text-meta text-muted-foreground">{pad(index + 1)}</p>
              <h2 id={`${id}-title`} className="mt-1 text-[clamp(1.5rem,2.6vw,2rem)]">{title}</h2>
            </div>
            <FadeIn distance={12} className="min-w-0">{content}</FadeIn>
          </section>
        ))}
      </div>
      <ProjectPagination slug={project.slug} />
    </article>
  );
}
