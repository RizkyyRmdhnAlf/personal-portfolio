import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { CaseStudy } from "@/components/projects/case-study";
import { ProjectCover } from "@/components/projects/project-cover";
import { AppBody } from "@/components/workspace/page-frame";
import { projectFilterLabels, projectHref, projects } from "@/data/projects";
import type { Language } from "@/lib/language";
import { pageText } from "@/lib/text/pages";
import { getText } from "@/lib/text/server";
import type { ProjectFilterCategory } from "@/types/project";
import { inGroup, type ExplorerGroup, type ExplorerItem } from "./project-groups";
import { ExplorerFallback, ExplorerPage, ExplorerWindow } from "./project-explorer";

function explorerItems(language: Language): ExplorerItem[] {
  const text = pageText[language];
  return projects[language].map((project) => ({
    slug: project.slug,
    href: projectHref(project),
    title: project.title,
    category: project.category,
    group: project.filterCategory,
    description: project.shortDescription,
    stack: project.technologies?.join(" / ") ?? "",
    technologies: project.technologies ?? [],
    live: !!project.demoUrl,
    source: !!project.repositoryUrl,
    details: [
      { label: text.projects.builtWith, value: project.technologies?.join(", ") },
      { label: text.projects.tools, value: project.tools?.join(", ") },
      { label: text.year, value: project.year?.toString() },
      { label: text.team, value: project.teamSize && project.teamSize > 1 ? text.people(project.teamSize) : undefined },
      { label: text.status, value: project.status },
    ].filter((detail): detail is { label: string; value: string } => !!detail.value),
    links: [
      ...(project.repositoryUrl ? [{ label: text.projects.repository, href: project.repositoryUrl }] : []),
      ...(project.demoUrl ? [{ label: text.liveDemo, href: project.demoUrl }] : []),
    ],
    cover: <ProjectCover project={project} sizes="(min-width: 640px) 320px, 100vw" />,
  }));
}

// Groups without projects are left out. "Live" and "Open source" appear with the first link.
function explorerGroups(items: ExplorerItem[], language: Language): ExplorerGroup[] {
  const text = pageText[language].projects;
  return [
    ...(Object.keys(projectFilterLabels) as ProjectFilterCategory[]).map((value) => ({ value, label: projectFilterLabels[value] })),
    { value: "live" as const, label: text.live },
    { value: "source" as const, label: text.openSource },
  ]
    .map((group) => ({ ...group, count: items.filter((item) => inGroup(item, group.value)).length }))
    .filter(({ count }) => count > 0);
}

export async function ProjectsApp() {
  const { language, text } = await getText();
  const items = explorerItems(language);
  const heading = (
    <div className="pt-2 pb-8 @4xl:px-3 @4xl:pt-6">
      <PageHeader id="projects-title" title={text.projects.title}>
        {text.projects.intro}
      </PageHeader>
    </div>
  );
  const props = { items, groups: explorerGroups(items, language), heading };

  return (
    <Suspense fallback={<ExplorerFallback {...props} />}>
      <ExplorerPage {...props} />
    </Suspense>
  );
}

export async function ProjectsWindow() {
  const { language } = await getText();
  const items = explorerItems(language);
  const caseStudies = Object.fromEntries(
    projects[language].map((project) => [project.slug, <AppBody key={project.slug}><CaseStudy project={project} level={2} /></AppBody>]),
  );
  return <ExplorerWindow items={items} groups={explorerGroups(items, language)} caseStudies={caseStudies} />;
}
