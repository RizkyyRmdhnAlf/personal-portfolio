"use client";

import { Moon, Sun } from "lucide-react";
import { useThemeSwitch } from "@/components/workspace/use-theme-switch";

export function ThemeToggle() {
  const { toggle } = useThemeSwitch();

  return (
    <button
      type="button"
      className="site-link grid size-11 cursor-pointer place-items-center desk:h-8 desk:w-9"
      onClick={toggle}
    >
      <Moon size={17} aria-hidden="true" className="dark:hidden" />
      <Sun size={17} aria-hidden="true" className="hidden dark:block" />
      <span className="sr-only dark:hidden">Switch to dark theme</span>
      <span className="sr-only hidden dark:block">Switch to light theme</span>
    </button>
  );
}
