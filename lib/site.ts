import type { Metadata } from "next";
import { profile } from "@/data/profile";
import type { Language } from "./language";
import { desktopText } from "./text/desktop";

// The public address, such as https://example.com. Without it, anything that needs a full address
// is left out, so a wrong one is never published. It is read while building.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || undefined;

export const siteTitle = (language: Language) => `${profile.name} | ${desktopText[language].siteTitle}`;
export const pageTitle = (title: string) => `${title} | ${profile.name}`;

export const shareImageSize = { width: 1200, height: 630 };

// The card shown when a link is shared. app/og draws the image: "home", or the slug of a project.
// Next.js adds the title and the description of the page.
export function shareCard(language: Language, image: string, alt: string): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      siteName: "Rizky OS",
      locale: language === "id" ? "id_ID" : "en_US",
      ...(siteUrl && { images: [{ url: `/og/${language}/${image}.png`, ...shareImageSize, type: "image/png", alt }] }),
    },
    twitter: { card: siteUrl ? "summary_large_image" : "summary" },
  };
}
