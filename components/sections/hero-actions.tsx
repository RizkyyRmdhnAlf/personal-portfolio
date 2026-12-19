import { ArrowDown, ChevronDown } from "lucide-react";
import { Magnetic } from "@/components/motion/magnetic";

export function HeroActions() {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
      <a
        href="#work"
        className="group inline-flex rounded-sm bg-accent px-5 py-0.5 text-background hover:bg-accent-hover motion-safe:transition-colors"
      >
        <Magnetic>
          View projects
          <ArrowDown
            aria-hidden="true"
            size={16}
            className="motion-safe:transition-transform motion-safe:group-hover:translate-y-1"
          />
        </Magnetic>
      </a>
      <a
        href="#about"
        className="site-link group inline-flex min-h-12 items-center gap-2"
      >
        About me
        <ChevronDown
          aria-hidden="true"
          size={16}
          className="motion-safe:transition-transform motion-safe:group-hover:translate-y-1"
        />
      </a>
    </div>
  );
}
