import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { FadeIn, TextReveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <PageTransition>
      <main>
        <Container>
          <Section aria-labelledby="not-found-title" className="grid min-h-[60dvh] content-center">
            <p className="font-mono text-[clamp(4.5rem,16vw,10rem)] leading-none tracking-tight text-muted-foreground">
              <span className="sr-only">Error </span>404
            </p>
            <h1 id="not-found-title" className="mt-6 text-[clamp(2.25rem,5vw,4rem)] tracking-[-0.05em]">
              <TextReveal>Page not found.</TextReveal>
            </h1>
            <FadeIn distance={8} delay={150}>
              <p className="text-body-lg mt-4 max-w-[44ch]">
                The page you&apos;re looking for doesn&apos;t exist or may have been moved.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
                <Link
                  href="/"
                  className="group inline-flex min-h-11 items-center gap-2 rounded-sm bg-accent px-5 text-sm font-medium text-background hover:bg-accent-hover motion-safe:transition-colors"
                >
                  <ArrowLeft
                    aria-hidden="true"
                    size={16}
                    className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
                  />
                  Back to home
                </Link>
                <TextLink href="/projects">Explore projects</TextLink>
              </div>
            </FadeIn>
          </Section>
        </Container>
      </main>
    </PageTransition>
  );
}
