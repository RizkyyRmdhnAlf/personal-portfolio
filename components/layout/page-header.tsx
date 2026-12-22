import type { ReactNode } from "react";
import { FadeIn, TextReveal } from "@/components/motion/reveal";

// Editorial page heading with an optional supporting paragraph on the right.
export function PageHeader({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <div className="grid gap-6 md:grid-cols-[3fr_2fr] md:items-end md:gap-12">
      <h1 id={id} className="text-display tracking-[-0.05em]">
        <TextReveal>{title}</TextReveal>
      </h1>
      {children && (
        <FadeIn distance={8} delay={150}>
          <p className="text-body-lg max-w-[34ch] md:pb-3">{children}</p>
        </FadeIn>
      )}
    </div>
  );
}
