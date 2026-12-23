import type { Metadata } from "next";
import { ResumeApp } from "@/components/apps/resume";
import { PageFrame } from "@/components/workspace/page-frame";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "CV",
  description: `Education, experience, projects, and skills of ${profile.name}.`,
};

export default function ResumePage() {
  return <PageFrame app="resume"><ResumeApp /></PageFrame>;
}
