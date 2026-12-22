import { ArrowUp, ArrowUpRight } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { destinations } from "@/data/navigation";
import { profile, socialLinks } from "@/data/profile";
import { Container } from "./container";
import { Wordmark } from "./wordmark";

async function currentYear() {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}

function BackToTop() {
  return (
    <a className="site-link group inline-flex min-h-11 items-center gap-2 text-sm" href="#top">
      Back to top
      <ArrowUp
        size={16}
        aria-hidden="true"
        className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1"
      />
    </a>
  );
}

export async function Footer() {
  return (
    <footer className="mt-auto">
      <Container>
        <div className="grid grid-cols-2 gap-6 border-t border-border py-8 text-sm md:grid-cols-[2fr_1fr_1fr] md:py-12">
          <div className="col-span-full md:col-span-1">
            <Wordmark />
            <p className="mt-2">{profile.education.field} student.</p>
            {profile.location && <p className="text-meta mt-1">{profile.location}</p>}
          </div>
          <nav aria-label="Footer">
            <ul>
              {destinations.map(({ label, href }) => (
                <li key={label}>
                  <Link className="site-link inline-flex min-h-11 items-center" href={href}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul>
            {socialLinks.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  rel={label === "Email" ? undefined : "me"}
                  className="site-link group inline-flex min-h-11 items-center gap-2"
                >
                  {label}
                  <ArrowUpRight
                    aria-hidden="true"
                    size={15}
                    className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-border py-5">
          <p className="text-meta">&copy; {await currentYear()} {profile.name}</p>
          <BackToTop />
        </div>
      </Container>
    </footer>
  );
}
