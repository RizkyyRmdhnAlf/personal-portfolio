"use client";

import { setLanguage, useLanguage } from "@/components/providers/language-provider";

// Offered in the other language, for visitors who can't read the current one.
const offers = {
  en: { to: "id", text: "Ganti ke Bahasa Indonesia" },
  id: { to: "en", text: "Switch to English" },
} as const;

export function LanguageToggle() {
  const language = useLanguage();
  const { to, text } = offers[language];

  return (
    <button
      type="button"
      title={text}
      onClick={() => setLanguage(to)}
      className="site-link inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-xs desk:min-h-8 desk:px-1"
    >
      {(["id", "en"] as const).map((code, index) => (
        <span key={code}>
          {index > 0 && <span className="px-0.5 text-muted-foreground">/</span>}
          <span className={code === language ? "font-bold" : "text-muted-foreground"}>{code.toUpperCase()}</span>
        </span>
      ))}
      <span lang={to} className="sr-only">, {text}</span>
    </button>
  );
}
