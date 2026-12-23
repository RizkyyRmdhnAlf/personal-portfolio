"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type PinnedProject = {
  slug: string;
  href: string;
  title: string;
  category: string;
  description: string;
  cover: ReactNode;
};

// Pointing at or focusing a title shows its cover, so the preview needs no extra step.
export function PinnedList({ projects }: { projects: readonly PinnedProject[] }) {
  const [active, setActive] = useState(projects[0].slug);
  const current = projects.find(({ slug }) => slug === active) ?? projects[0];

  return (
    <div className="grid grow gap-4 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] sm:gap-5">
      <div className="flex min-w-0 flex-col">
        <div className="relative aspect-video overflow-hidden rounded-lg bg-surface">
          {projects.map(({ slug, cover }) => (
            <div
              key={slug}
              aria-hidden={slug !== active}
              className={cn(
                "absolute inset-0 motion-safe:transition-[opacity,scale] motion-safe:duration-400 motion-safe:ease-(--ease)",
                slug === active ? "opacity-100" : "scale-[1.04] opacity-0",
              )}
            >
              {cover}
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted-foreground sm:min-h-[3lh]">{current.description}</p>
      </div>
      <ul className="-mx-2 flex flex-col sm:mx-0">
        {projects.map(({ slug, href, title, category }) => (
          <li key={slug}>
            <Link
              href={href}
              onPointerEnter={() => setActive(slug)}
              onFocus={() => setActive(slug)}
              data-current={slug === active}
              className="row-link block px-3 py-2"
            >
              <span className="block font-display leading-snug font-semibold tracking-[-0.02em]">{title}</span>
              <span className="block text-sm text-muted-foreground">{category}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
