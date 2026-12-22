import { ArrowUpRight } from "lucide-react";
import { StaggerReveal } from "@/components/motion/reveal";
import { profile, socialLinks } from "@/data/profile";
import { cn } from "@/lib/utils";

// Verified contact channels from data/profile.ts. Renders nothing when none exist.
export function ContactLinks({ className }: { className?: string }) {
  if (!socialLinks.length) return null;

  return (
    <StaggerReveal distance={8} className={cn("min-w-0 divide-y divide-border border-y border-border", className)}>
      {socialLinks.map(({ label, href }) => (
        <li key={label}>
          <a
            href={href}
            rel={label === "Email" ? undefined : "me"}
            className="site-link group flex min-h-14 items-center justify-between gap-4 py-4 text-accent"
          >
            <span>
              {label}
              {label === "Email" && <span className="block text-sm">{profile.email}</span>}
            </span>
            <ArrowUpRight
              aria-hidden="true"
              size={20}
              className="shrink-0 motion-safe:transition-transform motion-safe:duration-250 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
            />
          </a>
        </li>
      ))}
    </StaggerReveal>
  );
}
