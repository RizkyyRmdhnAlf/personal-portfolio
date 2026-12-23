import type { Metadata } from "next";
import { SettingsApp } from "@/components/apps/settings";
import { PageFrame } from "@/components/workspace/page-frame";

export const metadata: Metadata = {
  title: "Settings",
  description: "Theme, accent, background, and motion settings for this workspace.",
};

export default function SettingsPage() {
  return <PageFrame app="settings"><SettingsApp /></PageFrame>;
}
