import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // Thumbnails of the songs. The site's own server fetches them, so visitors' browsers don't contact
  // YouTube until they press play.
  images: { remotePatterns: [new URL("https://i.ytimg.com/vi/**")] },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
