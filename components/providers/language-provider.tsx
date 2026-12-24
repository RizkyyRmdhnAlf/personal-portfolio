"use client";

import { createContext, useContext, type ReactNode } from "react";
import { defaultLanguage, isLanguage, LANGUAGE_COOKIE, type Language } from "@/lib/language";
import { notify } from "@/lib/notice";
import { currentText, desktopText } from "@/lib/text/desktop";

const LanguageContext = createContext<Language>(defaultLanguage);

export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  return <LanguageContext value={language}>{children}</LanguageContext>;
}

export const useLanguage = () => useContext(LanguageContext);
export const useText = () => desktopText[useLanguage()];

// The choice is a cookie, because the server decides which version to send. Every page is
// built once per language, so changing it loads the page again; open windows and notes stay.
export function setLanguage(language: Language) {
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=31536000; samesite=lax`;
  const saved = document.cookie.split("; ").find((cookie) => cookie.startsWith(`${LANGUAGE_COOKIE}=`))?.split("=")[1];
  if (isLanguage(saved) && saved === language) location.reload();
  else notify(currentText().bar.cookiesBlocked);
}
