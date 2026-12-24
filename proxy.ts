import { NextResponse, type NextRequest } from "next/server";
import { defaultLanguage, isLanguage, LANGUAGE_COOKIE } from "@/lib/language";
import { paths } from "@/lib/paths";

const pages = new Set<string>(paths);

// Addresses have no language in them. The page itself lives in app/[lang], and the visitor's
// saved choice decides which version is sent. Unknown addresses are caught here as well: with
// Cache Components a page streams before it could call notFound(), which fixes the status at 200.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const saved = request.cookies.get(LANGUAGE_COOKIE)?.value;
  url.pathname = `/${isLanguage(saved) ? saved : defaultLanguage}${pages.has(url.pathname) ? url.pathname : "/not-found"}`;
  return NextResponse.rewrite(url);
}

// Everything but Next.js itself and files.
export const config = {
  matcher: "/((?!_next/|.*\\.).*)",
};
