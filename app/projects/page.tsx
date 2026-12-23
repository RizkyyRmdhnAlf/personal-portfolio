import type { Metadata } from "next";
import { ProjectsApp } from "@/components/apps/projects";
import { PageFrame } from "@/components/workspace/page-frame";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore projects by Rizky Ramadhan Alfarizi across web development, data visualization, Internet of Things, and cloud computing.",
};

export default function ProjectsPage() {
  return <PageFrame app="projects"><ProjectsApp /></PageFrame>;
}
