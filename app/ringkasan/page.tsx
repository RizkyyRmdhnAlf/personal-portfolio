import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { Summary } from "@/components/summary/summary";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Ringkasan",
  description: `${profile.name} on one page: projects, GitHub activity, contact, and CV.`,
};

export default function SummaryPage() {
  return <PageTransition><Summary /></PageTransition>;
}
