import type { Metadata } from "next";
import { GitHubApp } from "@/components/apps/github";
import { PageFrame } from "@/components/workspace/page-frame";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "GitHub",
  description: `Public GitHub activity and recent repositories by ${profile.name}.`,
};

export default function GitHubPage() {
  return <PageFrame app="github"><GitHubApp /></PageFrame>;
}
