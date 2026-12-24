import { ContactForm } from "@/components/contact/contact-form";
import { ContactLinks } from "@/components/contact/contact-links";
import { EmailAddress } from "@/components/contact/email-address";
import { ResumeLinks } from "@/components/contact/resume-link";
import { PageHeader, type Level } from "@/components/layout/page-header";
import { FadeIn } from "@/components/motion/reveal";
import { AppBody } from "@/components/workspace/page-frame";
import { profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function ContactApp({ level = 1 }: { level?: Level }) {
  const { text } = await getText();
  const { email, location, timeZoneLabel } = profile;

  return (
    <AppBody>
      <PageHeader id="contact-title" title={text.getInTouch} level={level}>
        {text.contact.intro}
      </PageHeader>
      <div className="mt-10 grid gap-8 @xl:grid-cols-[2fr_3fr] @xl:gap-10">
        <FadeIn distance={8} className="min-w-0 space-y-6">
          <EmailAddress />
          {location && (
            <dl>
              <dt className="text-meta text-muted-foreground">{text.contact.basedIn}</dt>
              <dd className="mt-0.5 text-body-lg">{location}</dd>
              <dd className="text-sm text-muted-foreground">{text.contact.timeZone} {timeZoneLabel}, UTC+7</dd>
            </dl>
          )}
          <ResumeLinks />
        </FadeIn>
        <div className="min-w-0 space-y-8">
          {email && <ContactForm email={email} />}
          <ContactLinks />
        </div>
      </div>
    </AppBody>
  );
}
