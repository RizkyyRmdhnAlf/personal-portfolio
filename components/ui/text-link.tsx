import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Internal link with a trailing arrow that nudges forward on hover.
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("site-link group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent", className)}
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        size={16}
        className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
      />
    </Link>
  );
}
