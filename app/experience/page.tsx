import type { Metadata } from "next";
import { ExperienceApp } from "@/components/apps/experience";
import { PageFrame } from "@/components/workspace/page-frame";

export const metadata: Metadata = {
  title: "Experience",
  description: "Explore Rizky's organizational leadership, academic collaboration, and development experience.",
};

export default function ExperiencePage() {
  return <PageFrame app="experience"><ExperienceApp /></PageFrame>;
}
