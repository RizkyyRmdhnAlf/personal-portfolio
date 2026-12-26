import type { ReactNode } from "react";
import type { SocialLink as Channel } from "@/data/profile";
import { getText } from "@/lib/text/server";

// Profiles on other sites open in a new tab. Email opens the visitor's own app.
export async function SocialLink({ link: { label, href }, className, children }: { link: Channel; className?: string; children: ReactNode }) {
  if (label === "Email") return <a href={href} className={className}>{children}</a>;
  const { ui } = await getText();
  return (
    <a href={href} target="_blank" rel="me noopener" className={className}>
      {children}
      <span className="sr-only"> {ui.newTab}</span>
    </a>
  );
}
