import { ArrowUp } from "lucide-react";
import { cacheLife } from "next/cache";
import { SocialLink } from "@/components/contact/social-link";
import { profile, professionalLinks } from "@/data/profile";
import { getText } from "@/lib/text/server";
import { cn } from "@/lib/utils";

async function currentYear() {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

export async function Footer({ className }: { className?: string }) {
  const { text } = await getText();
  return (
    <footer className={cn("flex flex-wrap items-center justify-between gap-x-6 px-(--gutter) py-3 text-sm lg:px-1", className)}>
      <p className="text-meta text-muted-foreground">&copy; {await currentYear()} {profile.name}</p>
      <ul className="flex flex-wrap items-center gap-x-6">
        {professionalLinks.map((link) => (
          <li key={link.label}>
            <SocialLink link={link} className="site-link inline-flex min-h-11 items-center">{link.label}</SocialLink>
          </li>
        ))}
        <li>
          <a className="site-link group inline-flex min-h-11 items-center gap-1.5" href="#top">
            {text.backToTop}
            <ArrowUp size={15} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5" />
          </a>
        </li>
      </ul>
    </footer>
  );
}
