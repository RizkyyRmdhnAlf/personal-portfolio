import type { Metadata } from "next";
import { TerminalApp } from "@/components/apps/terminal";
import { PageFrame } from "@/components/workspace/page-frame";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Terminal",
  description: `Explore the portfolio of ${profile.name} from a simulated terminal.`,
};

export default function TerminalPage() {
  return (
    <PageFrame app="terminal">
      <h1 className="sr-only">Terminal</h1>
      <TerminalApp />
    </PageFrame>
  );
}
