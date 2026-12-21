import { Suspense } from "react";
import { projectFilterLabels, projects } from "@/data/projects";
import type { ProjectFilterCategory } from "@/types/project";
import { ArchiveFilter, ArchiveView, type ArchiveCategory, type ArchiveEntry } from "./archive-filter";
import { ProjectRow } from "./project-preview";

export function ProjectArchive() {
  // Rows render on the server so cover checks and images stay out of the client bundle.
  const entries: ArchiveEntry[] = projects.map((project) => ({
    slug: project.slug,
    category: project.filterCategory,
    row: <ProjectRow project={project} archive />,
  }));

  const categories: ArchiveCategory[] = (Object.keys(projectFilterLabels) as ProjectFilterCategory[])
    .map((value) => ({
      value,
      label: projectFilterLabels[value],
      count: projects.filter((project) => project.filterCategory === value).length,
    }))
    .filter(({ count }) => count > 0);

  // The query string is unknown while prerendering, so the static shell shows every project.
  return (
    <Suspense fallback={<ArchiveView entries={entries} categories={categories} labels={projectFilterLabels} active="all" />}>
      <ArchiveFilter entries={entries} categories={categories} labels={projectFilterLabels} />
    </Suspense>
  );
}
