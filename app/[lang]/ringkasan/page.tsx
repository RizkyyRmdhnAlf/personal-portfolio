import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { Summary } from "@/components/summary/summary";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { text, ui } = await getText();
  return { title: ui.summary, description: text.meta.summary(profile.name), alternates: { canonical: "/ringkasan" } };
}

export default function SummaryPage() {
  return <PageTransition><Summary /></PageTransition>;
}
