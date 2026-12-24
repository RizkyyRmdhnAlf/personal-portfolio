import type { Metadata } from "next";
import { TerminalApp } from "@/components/apps/terminal";
import { PageFrame } from "@/components/workspace/page-frame";
import { getApp } from "@/data/apps";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function generateMetadata(): Promise<Metadata> {
  const { language, text } = await getText();
  return { title: getApp("terminal").label[language], description: text.meta.terminal(profile.name), alternates: { canonical: "/terminal" } };
}

export default function TerminalPage() {
  return (
    <PageFrame app="terminal">
      <h1 className="sr-only">Terminal</h1>
      <TerminalApp />
    </PageFrame>
  );
}
