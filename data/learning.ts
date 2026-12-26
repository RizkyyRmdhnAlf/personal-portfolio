import type { Pair } from "@/lib/language";

export type LearningEntry = {
  // YYYY-MM-DD
  date: string;
  title: Pair;
  href?: string;
};

// Courses, topics, or books, newest first. Add only real entries. While this is empty,
// Summary shows recent public GitHub activity instead, and About leaves the section out.
export const learning: readonly LearningEntry[] = [
  {
    date: "2026-12-23",
    title: { en: "Automated testing with Playwright", id: "Pengujian otomatis dengan Playwright" },
  },
  {
    date: "2026-12-19",
    title: {
      en: "Next.js and TypeScript, by building this portfolio",
      id: "Next.js dan TypeScript, lewat pembuatan portofolio ini",
    },
  },
];
