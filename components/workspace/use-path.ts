"use client";

import { usePathname } from "next/navigation";

// The address as visitors see it. While a page is prerendered, its path still starts with the
// folder of its language, because proxy.ts only puts it there afterwards.
export function usePath() {
  return usePathname().replace(/^\/(?:en|id)(?=\/|$)/, "") || "/";
}
