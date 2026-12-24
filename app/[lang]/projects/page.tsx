import type { Metadata } from "next";
import { ProjectsApp } from "@/components/apps/projects";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("projects").label[language], description: text.meta.projects(profile.name), alternates: { canonical: "/projects" } };
}

export default function ProjectsPage() {
  return <PageFrame app="projects"><ProjectsApp /></PageFrame>;
}
