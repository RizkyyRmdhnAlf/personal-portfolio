import { ContactForm } from "@/components/contact/contact-form";
import { ContactLinks } from "@/components/contact/contact-links";
import { CopyEmail } from "@/components/contact/copy-email";
import { PageHeader, type Level } from "@/components/layout/page-header";
import { FadeIn } from "@/components/motion/reveal";
import { AppBody } from "@/components/workspace/page-frame";
import { profile } from "@/data/profile";

export function ContactApp({ level = 1 }: { level?: Level }) {
  const { email, location, timeZoneLabel } = profile;

  return (
    <AppBody>
      <PageHeader id="contact-title" title="Get in touch" level={level}>
        Have a question, a project in mind, or just want to say hello? Feel free to reach out.
      </PageHeader>
      <div className="mt-10 grid gap-8 @xl:grid-cols-[2fr_3fr] @xl:gap-10">
        <FadeIn distance={8} className="min-w-0 space-y-6">
          {email && (
            <div>
              <p className="text-meta text-muted-foreground">Email</p>
              <p className="mt-0.5 text-body-lg">{email}</p>
              <CopyEmail email={email} />
            </div>
          )}
          {location && (
            <dl>
              <dt className="text-meta text-muted-foreground">Based in</dt>
              <dd className="mt-0.5 text-body-lg">{location}</dd>
              <dd className="text-sm text-muted-foreground">Time zone: {timeZoneLabel}, UTC+7</dd>
            </dl>
          )}
        </FadeIn>
        <div className="min-w-0 space-y-8">
          {email && <ContactForm email={email} />}
          <ContactLinks />
        </div>
      </div>
    </AppBody>
  );
}
