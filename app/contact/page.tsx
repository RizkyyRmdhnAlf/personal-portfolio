import type { Metadata } from "next";
import { ContactApp } from "@/components/apps/contact";
import { PageFrame } from "@/components/workspace/page-frame";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${profile.name}.`,
};

export default function ContactPage() {
  return <PageFrame app="contact"><ContactApp /></PageFrame>;
}
