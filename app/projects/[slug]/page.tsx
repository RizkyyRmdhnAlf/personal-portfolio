import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/projects/case-study";
import { AppBody, PageFrame } from "@/components/workspace/page-frame";
import { getProject, projects } from "@/data/projects";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

// Cover images become social previews once Phase 15 sets metadataBase. Without it,
// Next.js would publish them under a localhost origin.
export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: project.title, description: project.shortDescription };
}

// Unknown slugs are answered with a 404 by proxy.ts. notFound() covers any other path here.
export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  return (
    <PageFrame app="projects" detail={project.slug}>
      <AppBody><CaseStudy project={project} /></AppBody>
    </PageFrame>
  );
}
