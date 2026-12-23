import type { Metadata } from "next";
import { AboutApp } from "@/components/apps/about";
import { PageFrame } from "@/components/workspace/page-frame";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "About",
  description: `Learn more about ${profile.name}, an ${profile.education.field} student at ${profile.education.university}.`,
};

export default function AboutPage() {
  return <PageFrame app="about"><AboutApp /></PageFrame>;
}
