import type { ReactNode } from "react";
import { FadeIn, TextReveal } from "@/components/motion/reveal";

// Opening heading of an app: h1 on its page, h2 in a window.
export type Level = 1 | 2;

export function PageHeader({ id, title, level = 1, children }: {
  id: string;
  title: string;
  level?: Level;
  children?: ReactNode;
}) {
  const Heading = `h${level}` as const;

  return (
    <div className="grid gap-4 @2xl:grid-cols-[3fr_2fr] @2xl:items-end @2xl:gap-10">
      <Heading id={id} className="text-display tracking-[-0.05em]">
        <TextReveal>{title}</TextReveal>
      </Heading>
      {children && (
        <FadeIn distance={8} delay={120}>
          <p className="text-body-lg max-w-[34ch] text-muted-foreground @2xl:pb-1.5">{children}</p>
        </FadeIn>
      )}
    </div>
  );
}
