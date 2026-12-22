import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { ContactLinks } from "@/components/contact/contact-links";
import { CopyEmail } from "@/components/contact/copy-email";
import { ResumeLink } from "@/components/contact/resume-link";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { Magnetic } from "@/components/motion/magnetic";
import { PageTransition } from "@/components/motion/page-transition";
import { FadeIn } from "@/components/motion/reveal";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${profile.name}.`,
};

export default function ContactPage() {
  const { email, location } = profile;

  return (
    <PageTransition>
      <main>
        <Container>
          <Section aria-labelledby="contact-title">
            <PageHeader id="contact-title" title="Get in touch.">
              Have a question, a project in mind, or just want to say hello? Feel free to reach out.
            </PageHeader>
            <div className="mt-14 grid gap-10 border-t border-border pt-10 md:mt-20 md:grid-cols-[3fr_2fr] md:gap-12 lg:mt-24">
              <FadeIn distance={8} className="min-w-0 space-y-8">
                {email && (
                  <div>
                    <a
                      href={`mailto:${email}`}
                      aria-label={`Send an email to ${email}`}
                      className="inline-flex rounded-sm bg-accent px-5 py-0.5 text-sm font-medium text-background hover:bg-accent-hover motion-safe:transition-colors"
                    >
                      <Magnetic>
                        Say hello <Mail size={16} aria-hidden="true" />
                      </Magnetic>
                    </a>
                    <p className="mt-4 text-body-lg">{email}</p>
                    <CopyEmail email={email} />
                  </div>
                )}
                {location && (
                  <dl>
                    <dt className="text-meta text-muted-foreground">Based in</dt>
                    <dd className="mt-1 text-body-lg">{location}</dd>
                  </dl>
                )}
                <ResumeLink />
              </FadeIn>
              <ContactLinks />
            </div>
          </Section>
        </Container>
      </main>
    </PageTransition>
  );
}
