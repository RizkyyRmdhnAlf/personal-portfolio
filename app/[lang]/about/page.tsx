import type { Metadata } from "next";
import { AboutApp } from "@/components/apps/about";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("about").label[language], description: text.meta.about(profile.name), alternates: { canonical: "/about" } };
}

export default function AboutPage() {
  return <PageFrame app="about"><AboutApp /></PageFrame>;
}
