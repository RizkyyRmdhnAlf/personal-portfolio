"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useLayoutEffect, type ReactNode } from "react";
import { prepareLate } from "@/lib/preference-options";

export function ThemeProvider({ children }: { children: ReactNode }) {
  useLayoutEffect(prepareLate, []);

  return (
    <NextThemesProvider attribute="data-theme" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  );
}
