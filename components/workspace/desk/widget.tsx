import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// A labelled section on the desk. "panel" is a framed surface; "bare" is type set straight on
// the desk. Mixing the two keeps the workspace from turning into a wall of cards.
export function Widget({ id, title, aside, variant = "panel", busy, className, children }: {
  id: string;
  title: string;
  aside?: ReactNode;
  variant?: "panel" | "bare";
  busy?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      aria-busy={busy || undefined}
      className={cn("flex min-w-0 flex-col", variant === "panel" && "panel p-4 sm:p-5", className)}
    >
      <div className="mb-3 flex min-h-6 items-center justify-between gap-4">
        <h2 id={`${id}-title`} className="text-sm tracking-[-0.01em]">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function WidgetLink({ href, label, children }: { href: string; label?: string; children: ReactNode }) {
  const external = href.startsWith("http");
  const Icon = external ? ArrowUpRight : ArrowRight;
  const className = "site-link group -my-3 inline-flex min-h-11 shrink-0 items-center gap-1 text-sm text-muted-foreground";
  const content = (
    <>
      {children}
      <Icon size={14} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
    </>
  );
  return external
    ? <a href={href} aria-label={label} target="_blank" rel="me noopener" className={className}>{content}</a>
    : <Link href={href} aria-label={label} className={className}>{content}</Link>;
}
