import type { Pair } from "@/lib/language";

export type LearningEntry = {
  // YYYY-MM-DD
  date: string;
  title: Pair;
  href?: string;
};

// Courses, topics, or books, newest first. Add only real entries. While this is empty,
// the desk shows recent public GitHub activity instead.
export const learning: readonly LearningEntry[] = [];
