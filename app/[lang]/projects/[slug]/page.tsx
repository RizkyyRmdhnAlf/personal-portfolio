import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/projects/case-study";
import { AppBody, PageFrame } from "@/components/workspace/page-frame";
import { getProject, projectHref, projects } from "@/data/projects";
import { shareCard } from "@/lib/site";
import { getLanguage } from "@/lib/text/server";

export function generateStaticParams() {
  return projects.en.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const language = await getLanguage();
  const project = getProject((await params).slug, language);
  if (!project) return {};
  return {
    title: project.title,
    description: project.shortDescription,
    alternates: { canonical: projectHref(project) },
    ...shareCard(language, project.slug, project.title),
  };
}

// Unknown slugs are answered with a 404 by proxy.ts. notFound() covers any other path here.
export default async function ProjectPage({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const project = getProject((await params).slug, await getLanguage());
  if (!project) notFound();

  return (
    <PageFrame app="projects" detail={project.slug}>
      <AppBody><CaseStudy project={project} /></AppBody>
    </PageFrame>
  );
}
