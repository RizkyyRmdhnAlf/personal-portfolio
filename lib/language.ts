// The two languages of the site. Text that differs is written as a pair, { en: "…", id: "…" },
// right next to its translation. Anything else is the same in both.

export const languages = [
  { value: "en", label: "English" },
  { value: "id", label: "Bahasa Indonesia" },
] as const;

export type Language = (typeof languages)[number]["value"];
export type Pair<T = string> = Record<Language, T>;

export const defaultLanguage: Language = "en";
// Read by proxy.ts, which picks the version of the page to send.
export const LANGUAGE_COOKIE = "rizky-os-language";

export const isLanguage = (value: unknown): value is Language => languages.some((language) => language.value === value);

// What may be written in data/: at any level, either the value itself or a pair.
export type Source<T> = T | Pair<T> | (
  T extends readonly (infer Item)[] ? readonly Source<Item>[]
    : T extends object ? { [Key in keyof T]: Source<T[Key]> }
      : never
);

type Resolved<S> = S extends { en: infer T; id: unknown } ? T
  : S extends (...values: never[]) => unknown ? S
    : S extends object ? { [Key in keyof S]: Resolved<S[Key]> }
      : S;

function pick(source: unknown, language: Language): unknown {
  if (Array.isArray(source)) return source.map((item) => pick(item, language));
  if (!source || typeof source !== "object") return source;
  if ("en" in source && "id" in source) return source[language];
  return Object.fromEntries(Object.entries(source).map(([key, value]) => [key, pick(value, language)]));
}

const both = (source: unknown) => ({ en: pick(source, "en"), id: pick(source, "id") });

// Splits content into one complete version per language: projects.en and projects.id.
export const content = <T>(source: Source<T>) => both(source) as Pair<T>;
// The same for interface text, which may also contain functions.
export const dictionary = <S>(source: S) => both(source) as Pair<Resolved<S>>;
