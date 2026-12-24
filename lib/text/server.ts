import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { isLanguage, type Language } from "@/lib/language";
import { desktopText } from "./desktop";
import { pageText } from "./pages";

// The language of the page being rendered, from its folder in app/[lang].
export async function getLanguage(): Promise<Language> {
  const value = await lang();
  // A missing file, such as /photo.png, ends up here with its name as the language.
  if (!isLanguage(value)) notFound();
  return value;
}

// `text` is for pages; `ui` is what the browser uses too.
export async function getText() {
  const language = await getLanguage();
  return { language, text: pageText[language], ui: desktopText[language] };
}
