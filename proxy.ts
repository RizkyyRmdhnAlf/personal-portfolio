import { NextResponse, type NextRequest } from "next/server";
import { projects } from "@/data/projects";

const slugs = new Set(projects.map(({ slug }) => slug));

// With Cache Components, a case study streams its static shell before the page can call
// notFound(), which fixes the status at 200. Checking the slug first keeps a real 404.
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (!slugs.has(slug)) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
  }
}

export const config = {
  matcher: "/projects/:slug",
};
