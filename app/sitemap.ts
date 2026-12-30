import type { MetadataRoute } from "next";
import { getAllDocPages, getAllPosts } from "@/lib/content";
import { TODAY_BOARD_CHECKED } from "@/lib/hub";
import { OPPORTUNITY_DATABASE } from "@/lib/opportunities";
import { TOPICS } from "@/lib/topics";
import { absUrl } from "@/lib/site";

/**
 * Sitemap lastmod honesty (SEO audit P1 #9): a date is only emitted when
 * it is a real content date we can point to — a post/doc `updated`, the
 * newest guide in a topic hub or collection, the day the Today Board was
 * last checked by a person, or the latest opportunity check. Static
 * pages and calculators carry no date rather than a made-up one, and
 * changefreq/priority are dropped: Google ignores both.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const docs = getAllDocPages();
  // The newest published article is not necessarily the most recently updated.
  const latest = posts.reduce<string | undefined>(
    (max, p) => (!max || Date.parse(p.updated) > Date.parse(max) ? p.updated : max),
    undefined,
  );
  const topicLastModified = (category: string) =>
    posts.reduce<string | undefined>(
      (max, p) => p.category === category && (!max || Date.parse(p.updated) > Date.parse(max)) ? p.updated : max,
      undefined,
    );
  // Opportunity checks are stored as "26 Dec 2026" (one entry is just
  // "Dec 2026"); take the newest exact date and ignore the vague one.
  const MONTHS: Record<string, string> = {
    Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
    Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
  };
  const opportunitiesChecked = OPPORTUNITY_DATABASE.reduce<string | undefined>((max, x) => {
    const m = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/.exec(x.lastChecked);
    if (!m || !MONTHS[m[2]]) return max;
    const iso = `${m[3]}-${MONTHS[m[2]]}-${m[1].padStart(2, "0")}`;
    return !max || iso > max ? iso : max;
  }, undefined);
  const docUpdated = (slug: string) => docs.find((p) => p.slug === slug)?.updated || undefined;
  return [
    // Home and /guides/ are collections of the guides, so the newest
    // guide update is a real change date for both listings.
    { url: absUrl("/"), lastModified: latest },
    { url: absUrl("/start-here/") },
    { url: absUrl("/guides/"), lastModified: latest },
    { url: absUrl("/today/"), lastModified: TODAY_BOARD_CHECKED },
    { url: absUrl("/opportunities/"), lastModified: opportunitiesChecked },
    { url: absUrl("/help/") },
    { url: absUrl("/compare/") },
    { url: absUrl("/community/") },
    { url: absUrl("/tools/") },
    ...["budget-calculator", "emergency-fund-calculator", "savings-goal-calculator", "loan-calculator", "paye-calculator"].map((slug) => ({
      url: absUrl(`/tools/${slug}/`),
    })),
    { url: absUrl("/resources/bank-dispute-checklist/") },
    ...TOPICS.map((t) => ({
      url: absUrl(t.hub),
      lastModified: topicLastModified(t.category),
    })),
    ...posts.map((p) => ({
      url: absUrl(`/${p.slug}/`),
      lastModified: p.updated,
      // Image sitemap should reference the real article image, not its social preview.
      images: p.image ? [absUrl(p.image)] : undefined,
    })),
    { url: absUrl("/contact/") },
    // Press/citation page, published 30 Dec 2026. The board embed at
    // /embed/today-board/ is deliberately absent: it is noindex, and
    // /today/ is the board's home in search.
    { url: absUrl("/press/"), lastModified: "2026-12-30" },
    { url: absUrl("/authors/"), lastModified: docUpdated("authors") },
    ...docs
      .filter((p) => p.slug !== "authors")
      .map((p) => ({ url: absUrl(`/${p.slug}/`), lastModified: p.updated || undefined })),
  ];
}
