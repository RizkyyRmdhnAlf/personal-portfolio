import type { Metadata } from "next";
import { GitHubApp } from "@/components/apps/github";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("github").label[language], description: text.meta.github(profile.name), alternates: { canonical: "/github" } };
}

export default function GitHubPage() {
  return <PageFrame app="github"><GitHubApp /></PageFrame>;
}
