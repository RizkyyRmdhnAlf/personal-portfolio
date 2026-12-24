import type { Metadata } from "next";
import { SettingsApp } from "@/components/apps/settings";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("settings").label[language], description: text.meta.settings, alternates: { canonical: "/settings" } };
}

export default function SettingsPage() {
  return <PageFrame app="settings"><SettingsApp /></PageFrame>;
}
