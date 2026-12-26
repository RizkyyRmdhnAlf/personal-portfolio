import { Briefcase, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactLinks } from "@/components/contact/contact-links";
import { EmailAddress } from "@/components/contact/email-address";
import { ResumeLinks } from "@/components/contact/resume-link";
import { PageHeader, type Level } from "@/components/layout/page-header";
import { FadeIn } from "@/components/motion/reveal";
import { AppBody } from "@/components/workspace/page-frame";
import { bio, profile } from "@/data/profile";
import { getText } from "@/lib/text/server";

export async function ContactApp({ level = 1 }: { level?: Level }) {
  const { language, text } = await getText();
  const { email, location, timeZoneLabel } = profile;
  const facts = [
    { Icon: Briefcase, fact: bio[language].status },
    { Icon: MapPin, fact: location && `${location} (${timeZoneLabel})` },
  ].filter(({ fact }) => fact);

  return (
    <AppBody>
      <PageHeader id="contact-title" title={text.getInTouch} level={level}>
        {text.contact.intro}
      </PageHeader>
      <FadeIn distance={8} className="mt-8"><EmailAddress /></FadeIn>
      <div className="mt-8 grid gap-8 @xl:grid-cols-2 @xl:gap-10">
        <div className="min-w-0 space-y-5">
          <ContactLinks />
          <ul className="space-y-2 text-sm">
            {facts.map(({ Icon, fact }) => (
              <li key={fact} className="flex items-center gap-3">
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-muted-foreground" /> {fact}
              </li>
            ))}
          </ul>
          <ResumeLinks />
        </div>
        {email && <div className="min-w-0"><ContactForm email={email} /></div>}
      </div>
    </AppBody>
  );
}
