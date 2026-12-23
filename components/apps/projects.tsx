import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { CaseStudy } from "@/components/projects/case-study";
import { ProjectCover } from "@/components/projects/project-cover";
import { AppBody } from "@/components/workspace/page-frame";
import { projectFilterLabels, projectHref, projects } from "@/data/projects";
import type { ProjectFilterCategory } from "@/types/project";
import { inGroup, type ExplorerGroup, type ExplorerItem } from "./project-groups";
import { ExplorerFallback, ExplorerPage, ExplorerWindow } from "./project-explorer";

const items: ExplorerItem[] = projects.map((project) => ({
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
    { label: "Built with", value: project.technologies?.join(", ") },
    { label: "Tools", value: project.tools?.join(", ") },
    { label: "Year", value: project.year?.toString() },
    { label: "Team", value: project.teamSize && project.teamSize > 1 ? `${project.teamSize} people` : undefined },
    { label: "Status", value: project.status },
  ].filter((detail): detail is { label: string; value: string } => !!detail.value),
  links: [
    ...(project.repositoryUrl ? [{ label: "Repository", href: project.repositoryUrl }] : []),
    ...(project.demoUrl ? [{ label: "Live demo", href: project.demoUrl }] : []),
  ],
  cover: <ProjectCover project={project} sizes="(min-width: 640px) 320px, 100vw" />,
}));

// Groups without projects are left out. "Live" and "Open source" appear with the first link.
const groups: ExplorerGroup[] = [
  ...(Object.keys(projectFilterLabels) as ProjectFilterCategory[]).map((value) => ({ value, label: projectFilterLabels[value] })),
  { value: "live" as const, label: "Live" },
  { value: "source" as const, label: "Open source" },
]
  .map((group) => ({ ...group, count: items.filter((item) => inGroup(item, group.value)).length }))
  .filter(({ count }) => count > 0);

export function ProjectsApp() {
  const heading = (
    <div className="pt-2 pb-8 @4xl:px-3 @4xl:pt-6">
      <PageHeader id="projects-title" title="Projects">
        A collection of things I&apos;ve built, explored, and learned from.
      </PageHeader>
    </div>
  );
  const props = { items, groups, heading };

  return (
    <Suspense fallback={<ExplorerFallback {...props} />}>
      <ExplorerPage {...props} />
    </Suspense>
  );
}

export function ProjectsWindow() {
  const caseStudies = Object.fromEntries(
    projects.map((project) => [project.slug, <AppBody key={project.slug}><CaseStudy project={project} level={2} /></AppBody>]),
  );
  return <ExplorerWindow items={items} groups={groups} caseStudies={caseStudies} />;
}
