import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageTransition } from "@/components/motion/page-transition";
import { FadeIn, TextReveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { getText } from "@/lib/text/server";

export default async function NotFound() {
  const { text: { notFound: text } } = await getText();
  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="on-scene mx-auto w-full max-w-[84rem] px-(--gutter)">
          <section aria-labelledby="not-found-title" className="grid min-h-[70dvh] content-center">
            <p className="font-mono text-[clamp(4.5rem,16vw,10rem)] leading-none tracking-tight text-muted-foreground">
              <span className="sr-only">{text.error} </span>404
            </p>
            <h1 id="not-found-title" className="mt-6 text-[clamp(2.25rem,5vw,4rem)] tracking-[-0.05em]">
              <TextReveal>{text.title}</TextReveal>
            </h1>
            <FadeIn distance={8} delay={150}>
              <p className="text-body-lg mt-4 max-w-[44ch]">
                {text.text}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
                <Link
                  href="/"
                  className="group inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-background hover:bg-accent-hover motion-safe:transition-colors"
                >
                  <ArrowLeft
                    aria-hidden="true"
                    size={16}
                    className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
                  />
                  {text.back}
                </Link>
                <TextLink href="/projects">{text.projects}</TextLink>
              </div>
            </FadeIn>
          </section>
      </main>
    </PageTransition>
  );
}
