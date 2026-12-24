import type { Metadata } from "next";
import { ExperienceApp } from "@/components/apps/experience";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("experience").label[language], description: text.meta.experience, alternates: { canonical: "/experience" } };
}

export default function ExperiencePage() {
  return <PageFrame app="experience"><ExperienceApp /></PageFrame>;
}
