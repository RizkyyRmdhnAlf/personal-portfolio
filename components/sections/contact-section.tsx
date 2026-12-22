import { Mail } from "lucide-react";
import { ContactLinks } from "@/components/contact/contact-links";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Magnetic } from "@/components/motion/magnetic";
import { FadeIn, TextReveal } from "@/components/motion/reveal";
import { profile } from "@/data/profile";

export function ContactSection() {
  const { email } = profile;

  return (
    <Container>
      <Section
        id="contact"
        tabIndex={-1}
        aria-labelledby="contact-title"
        className="grid scroll-mt-20 items-end gap-8 border-t border-border md:scroll-mt-24 md:grid-cols-[3fr_2fr] md:gap-12"
      >
        <div>
          <h2 id="contact-title" className="text-[clamp(2.75rem,6vw,5.5rem)] tracking-[-0.05em]">
            <TextReveal>Get in touch.</TextReveal>
          </h2>
          <FadeIn distance={8} className="mt-5">
            <p className="text-body-lg max-w-[42ch]">
              Feel free to reach out if you&apos;d like to discuss a project,
              collaborate, or just say hello.
            </p>
          </FadeIn>
          {email && (
            <a
              href={`mailto:${email}`}
              aria-label={`Say hello by email to ${email}`}
              className="mt-8 inline-flex rounded-sm bg-accent px-5 py-0.5 text-sm font-medium text-background hover:bg-accent-hover motion-safe:transition-colors"
            >
              <Magnetic>
                Say hello <Mail size={16} aria-hidden="true" />
              </Magnetic>
            </a>
          )}
        </div>
        <ContactLinks />
      </Section>
    </Container>
  );
}
