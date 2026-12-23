"use client";

import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import { useMotionAllowed } from "@/components/motion/settings";

export type ThemeChoice = "light" | "dark" | "system";

// Changes the theme with a short cross-fade where the browser supports it.
export function useThemeSwitch() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const allowed = useMotionAllowed();

  function change(next: ThemeChoice) {
    const resolved = next === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      : next;
    const apply = () => {
      document.documentElement.dataset.theme = resolved;
      flushSync(() => setTheme(next));
    };
    if (allowed && resolved !== resolvedTheme && document.startViewTransition) document.startViewTransition(apply);
    else setTheme(next);
  }

  return { theme, change, toggle: () => change(resolvedTheme === "dark" ? "light" : "dark") };
}
