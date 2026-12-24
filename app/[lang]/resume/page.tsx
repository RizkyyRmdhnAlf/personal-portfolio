import type { Metadata } from "next";
import { ResumeApp } from "@/components/apps/resume";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("resume").label[language], description: text.meta.resume(profile.name), alternates: { canonical: "/resume" } };
}

export default function ResumePage() {
  return <PageFrame app="resume"><ResumeApp /></PageFrame>;
}
