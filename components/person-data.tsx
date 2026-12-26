import { bio, profile, professionalLinks } from "@/data/profile";
import { siteUrl } from "@/lib/site";
import { getLanguage } from "@/lib/text/server";

// Tells search engines who the site is about. Only facts from data/profile.ts; JSON.stringify
// drops the empty ones.
export async function PersonData() {
  const { introduction, field } = bio[await getLanguage()];
  const { name, location, education, interests, portrait, email } = profile;
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    description: introduction,
    url: siteUrl && new URL("/", siteUrl).href,
    image: siteUrl && new URL(portrait.src, siteUrl).href,
    email: email && `mailto:${email}`,
    homeLocation: location && { "@type": "Place", name: location },
    affiliation: { "@type": "CollegeOrUniversity", name: education.university },
    knowsAbout: [field, ...interests.map(({ label }) => label)],
    sameAs: professionalLinks.map(({ href }) => href).filter((href) => href.startsWith("https:")),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
    />
  );
}
