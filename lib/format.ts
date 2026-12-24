import type { Language } from "./language";

const locales: Record<Language, string> = { en: "en-GB", id: "id-ID" };

export const dateFormat = (language: Language, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locales[language], options);

// Clocks use a colon in both languages, as digital clocks do.
export const timeFormat = (options?: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...options });

export const formatNumber = (value: number, language: Language) => value.toLocaleString(locales[language]);
