import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import type { Level } from "@/components/layout/page-header";
import { publicAssetExists } from "@/lib/assets";
import type { PageText } from "@/lib/text/pages";
import { getText } from "@/lib/text/server";
import { cn } from "@/lib/utils";
import type { Project, ProjectLink } from "@/types/project";
import { ProjectGallery } from "./project-gallery";
import { ProjectPagination } from "./project-pagination";
import { ProjectCover } from "./project-cover";

type CaseSection = { id: string; title: string; content: ReactNode; wide?: boolean };

const pad = (value: number) => String(value).padStart(2, "0");

function Prose({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className="text-body-lg max-w-[58ch] space-y-5">
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
  );
}

function projectLinks({ repositoryUrl, demoUrl, links = [] }: Project, text: PageText): ProjectLink[] {
  return [
    ...(repositoryUrl
      ? [{ label: repositoryUrl.includes("github.com") ? text.caseStudy.githubRepository : text.projects.repository, href: repositoryUrl }]
      : []),
    ...(demoUrl ? [{ label: text.liveDemo, href: demoUrl }] : []),
    ...links,
  ];
}

function TechnologyStack({ project, text }: { project: Project; text: PageText }) {
  const groups = [
    { label: text.caseStudy.technologies, items: project.technologies },
    { label: text.projects.tools, items: project.tools },
    { label: text.caseStudy.methods, items: project.methodologies },
  ].filter((group): group is { label: string; items: readonly string[] } => !!group.items?.length);

  return (
    <dl className="max-w-[68ch] border-b border-border">
      {groups.map(({ label, items }) => (
        <div key={label} className="grid gap-1 border-t border-border py-4 @xl:grid-cols-[9rem_1fr] @xl:gap-6">
          <dt className="text-meta text-muted-foreground @xl:pt-1">{label}</dt>
          <dd>{items.join(" / ")}</dd>
        </div>
      ))}
    </dl>
  );
}

function KeyFeatures({ project, text }: { project: Project; text: PageText }) {
  const { keyFeatures = [], teamSize, contribution } = project;
  // Without a confirmed personal contribution, features are credited to the team.
  const teamNote = teamSize && teamSize > 1 && !contribution?.length
    ? text.caseStudy.builtByTeam(teamSize)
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

function Challenges({ project, text }: { project: Project; text: PageText }) {
  return (
    <ul className="max-w-[68ch] border-b border-border">
      {project.challenges?.map(({ challenge, solution }) => (
        <li key={challenge} className="border-t border-border py-4">
          <p>{challenge}</p>
          {solution && (
            <p className="mt-2 text-muted-foreground">
              <span className="text-meta mr-2 text-accent">{text.caseStudy.solution}</span>
              {solution}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function caseSections(project: Project, page: PageText): CaseSection[] {
  const text = page.caseStudy;
  const { overview, problem, approach, contribution, developmentProcess, keyFeatures,
    challenges, outcome, lessonsLearned } = project;
  const gallery = project.gallery?.filter(({ src }) => publicAssetExists(src)) ?? [];
  const hasStack = !!(project.technologies?.length || project.tools?.length || project.methodologies?.length);
  const solved = challenges?.some(({ solution }) => solution);

  const sections: (CaseSection | false | undefined)[] = [
    !!overview?.length && { id: "overview", title: text.overview, content: <Prose paragraphs={overview} /> },
    !!problem?.length && { id: "problem", title: text.problem, content: <Prose paragraphs={problem} /> },
    !!approach?.length && { id: "approach", title: text.approach, content: <Prose paragraphs={approach} /> },
    !!contribution?.length && {
      id: "contribution", title: text.contribution, content: <Prose paragraphs={contribution} />,
    },
    !!developmentProcess?.length && {
      id: "process", title: text.process, content: <Prose paragraphs={developmentProcess} />,
    },
    hasStack && { id: "stack", title: text.stack, content: <TechnologyStack project={project} text={page} /> },
    !!keyFeatures?.length && { id: "features", title: text.features, content: <KeyFeatures project={project} text={page} /> },
    !!challenges?.length && {
      id: "challenges",
      title: solved ? text.challengesSolved : text.challenges,
      content: <Challenges project={project} text={page} />,
    },
    !!gallery.length && {
      id: "gallery", title: text.gallery, content: <ProjectGallery images={gallery} />, wide: true,
    },
    !!outcome?.length && { id: "outcome", title: text.outcome, content: <Prose paragraphs={outcome} /> },
    !!lessonsLearned?.length && {
      id: "lessons", title: page.whatILearned, content: <Prose paragraphs={lessonsLearned} />,
    },
  ];
  return sections.filter((section): section is CaseSection => !!section);
}

async function ProjectHeader({ project, level }: { project: Project; level: Level }) {
  const { text, ui } = await getText();
  const Heading = `h${level}` as const;
  const { id, title, category, year, shortDescription, projectType, role, teamSize, status } = project;
  const links = projectLinks(project, text);
  const details = [
    { label: text.caseStudy.type, value: projectType },
    { label: text.year, value: year },
    { label: text.caseStudy.role, value: role },
    { label: text.team, value: teamSize && (teamSize === 1 ? text.caseStudy.individual : text.people(teamSize)) },
    { label: text.status, value: status },
  ].filter(({ value }) => value);

  return (
    <div>
      {/* A window has its own bar for going back. */}
      {level === 1 && (
        <Link href="/projects" className="site-link group inline-flex min-h-11 max-md:hidden items-center gap-2 text-sm font-medium">
          <ArrowLeft
            aria-hidden="true"
            size={16}
            className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
          />
          {text.caseStudy.back}
        </Link>
      )}
      <div className="mt-6 grid gap-8 @4xl:grid-cols-[2fr_1fr] @4xl:items-end @4xl:gap-14">
        <div className="min-w-0">
          <p className="text-meta text-accent">
            {pad(id)} / {category}
            {year && <> / {year}</>}
          </p>
          <Heading id="project-title" className="mt-3 text-display tracking-[-0.05em]">
            <TextReveal>{title}</TextReveal>
          </Heading>
          <FadeIn distance={8} delay={150} className="mt-6">
            <p className="text-body-lg max-w-[48ch]">{shortDescription}</p>
          </FadeIn>
        </div>
        {details.length > 0 && (
          <StaggerReveal
            as="dl"
            distance={8}
            delay={200}
            className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-5 text-sm @xl:grid-cols-3 @4xl:grid-cols-1"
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
                <span className="sr-only">{ui.newTab}</span>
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
    </div>
  );
}

export async function CaseStudy({ project, level = 1 }: { project: Project; level?: Level }) {
  const { text } = await getText();
  const sections = caseSections(project, text);
  const Heading = level === 1 ? "h2" : "h3";
  const illustrated = !publicAssetExists(project.coverImage);

  return (
    <article aria-labelledby="project-title">
      <ProjectHeader project={project} level={level} />
      <FadeIn duration={600} distance={16} className="mt-8 @2xl:mt-10">
        <ProjectCover
          project={project}
          sizes="(min-width: 1408px) 1200px, 100vw"
          preload={level === 1}
          className="rounded-lg @4xl:aspect-[21/9]"
        />
        {illustrated && <p className="text-meta mt-2 text-muted-foreground">{text.caseStudy.illustration}</p>}
      </FadeIn>
      <div className="mt-8 @2xl:mt-10">
        {sections.map(({ id, title, content, wide }, index) => (
          <section
            key={id}
            aria-labelledby={`${id}-title`}
            className={cn(
              "grid gap-4 border-t border-border py-8 @2xl:gap-10 @2xl:py-10",
              !wide && "@2xl:grid-cols-[1fr_2fr]",
            )}
          >
            <div>
              <p className="text-meta text-muted-foreground">{pad(index + 1)}</p>
              <Heading id={`${id}-title`} className="mt-1 text-title">{title}</Heading>
            </div>
            <FadeIn distance={12} className="min-w-0">{content}</FadeIn>
          </section>
        ))}
      </div>
      <ProjectPagination slug={project.slug} />
    </article>
  );
}
