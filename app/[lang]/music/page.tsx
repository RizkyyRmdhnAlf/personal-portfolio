import type { Metadata } from "next";
import { MusicApp } from "@/components/apps/music/music";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("music").label[language], description: text.meta.music(profile.shortName), alternates: { canonical: "/music" } };
}

export default async function MusicPage() {
  const { language } = await getText();
  return (
    <PageFrame app="music">
      <h1 className="sr-only">{getApp("music").label[language]}</h1>
      <MusicApp />
    </PageFrame>
  );
}
