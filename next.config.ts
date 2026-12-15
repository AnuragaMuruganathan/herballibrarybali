import type { NextConfig } from "next";

// Old addresses (the WordPress site and the earlier multi-page version) open the matching section.
const moved: Record<string, string[]> = {
  menu: ["/menu", "/e-catalogue"],
  kitchen: ["/sustainability"],
  events: ["/events", "/event/:slug"],
  offers: ["/offers", "/special-offers", "/special-offer/:slug"],
  experiences: ["/experiences", "/experience/:slug"],
  celebrations: ["/celebrations", "/celebrations/:slug", "/celebrations-herblibrary"],
  contact: ["/contact"],
  top: ["/blog", "/articles", "/articles/:slug", "/:year(20\\d{2})/:month(\\d{2})/:day(\\d{2})/:slug"],
};

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // Pictures are resized in advance by scripts/images.mjs, so the Vercel image service is never used.
  images: { unoptimized: true },
  async redirects() {
    const chapter = { source: "/menu/:slug", destination: "/?chapter=:slug#menu", permanent: true };
    return [chapter, ...Object.entries(moved).flatMap(([id, from]) => from.map((source) => ({ source, destination: `/#${id}`, permanent: true })))];
  },
  async headers() {
    return [{ source: "/:dir(img|video|brand)/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
};

export default nextConfig;
