import { ArrowUpRight, Mail } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Magnetic } from "@/components/motion/magnetic";
import { FadeIn, StaggerReveal, TextReveal } from "@/components/motion/reveal";
import { profile, socialLinks } from "@/data/profile";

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
        {socialLinks.length > 0 && (
          <StaggerReveal distance={8} className="min-w-0 divide-y divide-border border-y border-border">
            {socialLinks.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  rel={label === "Email" ? undefined : "me"}
                  className="site-link group flex min-h-14 items-center justify-between gap-4 py-4 text-accent"
                >
                  <span>
                    {label}
                    {label === "Email" && <span className="block text-sm">{email}</span>}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    size={20}
                    className="shrink-0 motion-safe:transition-transform motion-safe:duration-250 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
                  />
                </a>
              </li>
            ))}
          </StaggerReveal>
        )}
      </Section>
    </Container>
  );
}
