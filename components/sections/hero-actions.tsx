"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";

type HeroActionsProps = {
  projectsUrl: string;
  about: string;
};

export function HeroActions({ projectsUrl, about }: HeroActionsProps) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
        <a
          href={projectsUrl}
          className="group inline-flex rounded-sm bg-accent px-5 py-0.5 text-background hover:bg-accent-hover motion-safe:transition-colors"
        >
          <Magnetic>
            View projects
            <ArrowUpRight
              aria-hidden="true"
              size={16}
              className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            />
          </Magnetic>
        </a>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
          className="site-link group inline-flex min-h-12 cursor-pointer items-center gap-2"
        >
          About me
          <ChevronDown
            aria-hidden="true"
            size={16}
            className="group-aria-expanded:rotate-180 motion-safe:transition-transform"
          />
        </button>
      </div>
      <p id={id} hidden={!expanded} className="mt-5 max-w-[48ch]">
        {about}
      </p>
    </div>
  );
}
