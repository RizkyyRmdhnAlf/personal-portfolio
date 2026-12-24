import type { MetadataRoute } from "next";
import { paths } from "@/lib/paths";
import { siteUrl } from "@/lib/site";

// Settings has nothing to find. Dates are left out, because the site doesn't record them.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return paths.filter((path) => path !== "/settings").map((path) => ({ url: new URL(path, siteUrl).href }));
}
