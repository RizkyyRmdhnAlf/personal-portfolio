"use client";

import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import { useMotionAllowed } from "@/components/motion/settings";
import type { ThemeChoice } from "@/lib/preference-options";

// The theme a choice stands for right now.
function resolve(choice: string | undefined) {
  if (choice === "time") return document.documentElement.dataset.timeTheme;
  if (choice === "system") return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return choice;
}

// Changes the theme with a short cross-fade where the browser supports it.
export function useThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const allowed = useMotionAllowed();

  function change(next: ThemeChoice) {
    const apply = () => {
      document.documentElement.dataset.theme = next === "system" ? resolve(next) : next;
      flushSync(() => setTheme(next));
    };
    if (allowed && resolve(next) !== resolve(theme) && document.startViewTransition) document.startViewTransition(apply);
    else setTheme(next);
  }

  return { theme, change, toggle: () => change(resolve(theme) === "dark" ? "light" : "dark") };
}
