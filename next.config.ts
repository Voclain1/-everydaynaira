import type { NextConfig } from "next";
import linkFixes from "./lib/legacy-link-fixes.json";
import legacyIds from "./lib/legacy-ids.json";

/**
 * Every URL from the WordPress site keeps working:
 *  - posts and pages render at the same /slug/ paths (trailing slash kept)
 *  - WordPress-only URLs (categories, authors, feeds, Rank Math sitemaps, ?p= links)
 *    301 to their new equivalents
 *  - internal links that were broken on the old site now point to the right guide
 */
const CATEGORY_TO_HUB: Record<string, string> = {
  budgeting: "/budgeting/",
  savings: "/saving/",
  banking: "/banking/",
  debt: "/debt/",
  income: "/income/",
  "money-safety": "/money-safety/",
  uncategorized: "/",
};

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    // Source images are already WebP; AVIF re-encoding cost more CPU than
    // it saved. 30-day optimizer cache (default is 60s) stops repeat
    // transformations/cache reads for slug-named, effectively immutable
    // post images. Replacing an image under the same name can take up to
    // 30 days to refresh in the optimizer cache — rename on replace.
    formats: ["image/webp"],
    minimumCacheTTL: 2592000,
  },
  async redirects() {
    return [
      ...Object.entries(CATEGORY_TO_HUB).flatMap(([cat, hub]) => [
        { source: `/category/${cat}`, destination: hub, permanent: true },
        { source: `/category/${cat}/page/:n`, destination: hub, permanent: true },
      ]),
      { source: "/author/:name", destination: "/authors/", permanent: true },
      { source: "/author/:name/page/:n", destination: "/authors/", permanent: true },
      { source: "/tag/:tag", destination: "/", permanent: true },
      { source: "/page/:n", destination: "/", permanent: true },
      { source: "/feed", destination: "/feed.xml", permanent: true },
      { source: "/comments/feed", destination: "/feed.xml", permanent: true },
      { source: "/:slug/feed", destination: "/:slug/", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/:type(post|page|category|local|author)-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap", destination: "/sitemap.xml", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      // Cannibalisation fix: thin duplicate consolidated into the full guide
      { source: "/bank-charges-nigeria", destination: "/bank-charges-in-nigeria-explained/", permanent: true },
      { source: "/bank-charges-nigeria/", destination: "/bank-charges-in-nigeria-explained/", permanent: true },
      ...Object.entries(legacyIds as Record<string, string>).flatMap(([id, dest]) => [
        { source: "/", has: [{ type: "query" as const, key: "p", value: id }], destination: dest, permanent: true },
        { source: "/", has: [{ type: "query" as const, key: "page_id", value: id }], destination: dest, permanent: true },
      ]),
      ...Object.entries(linkFixes as Record<string, string>).map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    // Static HTML/RSC/feed responses: let Vercel's CDN hold them for an
    // hour (stale-while-revalidate after that) instead of every hit —
    // reader, bot or RSC prefetch — counting as an ISR read. Browsers
    // still revalidate (max-age=0), auth/dashboard/API stay private
    // below, and a new deployment serves fresh prerenders. This was
    // ~35k ISR reads/day and Fluid CPU at 95% of the Hobby cap
    // (Dec 2026) on a fully static site.
    const cdnCache = [
      { key: "Cache-Control", value: "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" },
    ];
    const noStore = [{ key: "Cache-Control", value: "private, no-cache, no-store, max-age=0, must-revalidate" }];
    return [
      {
        // Slug-named post images/infographics: long browser/CDN cache.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      ...[
        "/",
        "/:slug/",
        "/guides/",
        "/tools/",
        "/tools/:slug/",
        "/resources/:path*",
        "/sitemap.xml",
        "/feed.xml",
        "/search-index.json",
        "/robots.txt",
        "/og/:slug/",
      ].map((source) => ({ source, headers: cdnCache })),
      // Never CDN-cache anything session- or user-specific. These come
      // after the /:slug/ rule so they win for sign-in/sign-up.
      ...["/sign-in/", "/sign-up/", "/dashboard/:path*", "/admin/:path*", "/auth/:path*", "/api/:path*"].map(
        (source) => ({ source, headers: noStore }),
      ),
      {
        // Today Board figures are public and identical for every reader,
        // so this one API route is CDN-cached for an hour (the official
        // dollar refreshes itself from CBN behind it). Comes after the
        // /api/:path* no-store rule so it wins for this route only.
        source: "/api/today-board/",
        headers: [
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // The one route other sites may frame: the Today Board embed
        // offered on /press/. Comes after the catch-all above so these
        // values win for this route only; every other page keeps the
        // same-origin framing rule. frame-ancestors is the rule modern
        // browsers follow; the X-Frame-Options value replaces
        // SAMEORIGIN so older ones do not block the embed either. The
        // embed is noindex — /today/ is the board's home in search.
        source: "/embed/today-board/",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors *" },
          { key: "X-Frame-Options", value: "ALLOWALL" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          {
            key: "Cache-Control",
            value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        // Recorded board snapshots are public and identical for every
        // reader, like the live board route above.
        source: "/api/today-board/history/",
        headers: [
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
