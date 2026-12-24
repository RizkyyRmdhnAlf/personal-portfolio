import type { Metadata } from "next";
import { ContactApp } from "@/components/apps/contact";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("contact").label[language], description: text.meta.contact(profile.name), alternates: { canonical: "/contact" } };
}

export default function ContactPage() {
  return <PageFrame app="contact"><ContactApp /></PageFrame>;
}
