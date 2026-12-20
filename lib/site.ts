export const SITE = {
  name: "EverydayNaira",
  legalName: "EveryDay Naira",
  url: "https://www.everydaynaira.com", // Matches the live 200 host; the apex redirects to www.
  tagline: "Practical money guidance for everyday Nigerians",
  description:
    "EverydayNaira helps Nigerians understand budgeting, saving, emergency funds, bank charges, debt, and everyday money decisions with clear, practical guidance.",
  email: "ben@everydaynaira.com",
  locale: "en_NG",
};

/**
 * Social profiles shown in the header and footer. This is the one place to
 * edit them — components/SocialLinks.tsx renders whatever is listed here.
 *
 * TODO (before merging / announcing): both URLs below are placeholders.
 * They have NOT been verified as live EverydayNaira accounts. Replace each
 * href with the real profile/channel URL once it exists, then remove this
 * note. Until then, do not add these URLs to structured data (`sameAs`),
 * metadata, or anywhere else that would present them as confirmed profiles.
 */
export const SOCIAL_LINKS = [
  {
    id: "facebook",
    label: "Facebook",
    // TODO: placeholder — verify/replace with the real Facebook Page URL.
    href: "https://www.facebook.com/everydaynaira",
    ariaLabel: "EverydayNaira on Facebook (opens in a new tab)",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    // TODO: placeholder — replace with the real WhatsApp Channel invite URL
    // (https://whatsapp.com/channel/<channel-id>) once the channel exists.
    href: "https://whatsapp.com/channel/TODO-REPLACE-WITH-REAL-CHANNEL-ID",
    ariaLabel: "EverydayNaira WhatsApp Channel (opens in a new tab)",
  },
] as const;

export type SocialLinkId = (typeof SOCIAL_LINKS)[number]["id"];

export type Author = {
  slug: string;
  name: string;
  initials: string;
  role: string;
  kind: "person" | "desk";
  url: string;
  /** Only real people get a photo; desks use the site logo, never a fake portrait. */
  image?: string;
  bio: string;
  expertise: string[];
};

/**
 * Bylines are transparent team desks, not invented people. The Editorial Desk
 * covers guides, explainers and consumer help; the Research Desk covers data,
 * rates, trackers and calculators. Benedict, as Founder & Editor-in-Chief,
 * reviews everything both desks publish.
 */
export type AuthorKey = "benedict" | "editorial-desk" | "research-desk";

export const AUTHORS: Record<AuthorKey, Author> = {
  benedict: {
    slug: "benedict",
    name: "Benedict Arinze Belolisah",
    initials: "BA",
    role: "Founder & Editor-in-Chief, EverydayNaira",
    kind: "person",
    url: "/authors/#founder-editor",
    image: "/images/benedict-belolisah.jpg",
    bio: "Benedict Arinze Belolisah is the founder and editor-in-chief of EverydayNaira, an independent personal finance publication focused on helping Nigerians understand money in simple, practical terms. He reviews every guide the Editorial and Research Desks publish.",
    expertise: ["Budgeting", "Saving", "Banking basics", "Debt explainers", "Salary management", "Everyday money decisions"],
  },
  "editorial-desk": {
    slug: "editorial-desk",
    name: "EverydayNaira Editorial Desk",
    initials: "ED",
    role: "Guides, explainers and consumer help",
    kind: "desk",
    url: "/authors/#editorial-desk",
    image: "/icon.svg",
    bio: "The EverydayNaira Editorial Desk writes our practical guides, explainers and consumer-help articles — bank problems, money safety, budgeting, debt and everyday money decisions, in plain language with clear next steps.",
    expertise: ["Banking problems", "Money safety", "Budgeting", "Debt", "Consumer rights", "How-to guides"],
  },
  "research-desk": {
    slug: "research-desk",
    name: "EverydayNaira Research Desk",
    initials: "RD",
    role: "Data, rates, trackers and calculators",
    kind: "desk",
    url: "/authors/#research-desk",
    image: "/icon.svg",
    bio: "The EverydayNaira Research Desk handles our data-led work — rates, fees, prices, tax and pension figures, trackers and calculators — checked against dated primary sources so readers can see what the numbers are and when they were true.",
    expertise: ["Rates and fees", "Prices and trackers", "Tax and PAYE", "Treasury bills and bonds", "Calculators", "Worked examples"],
  },
};

/** Every desk article is reviewed by the Founder & Editor-in-Chief. */
export const REVIEWER: AuthorKey = "benedict";

export const absUrl = (path = "/") => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;

/** Open Graph + Twitter image fields for a page, pointing at /og/<key>/ */
export const ogFor = (key: string, alt: string) => {
  const images = [{ url: `/og/${key}/`, width: 1200, height: 630, alt }];
  return { openGraph: { images }, twitter: { card: "summary_large_image" as const, images: images.map((i) => i.url) } };
};
