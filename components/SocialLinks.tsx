import { SOCIAL_LINKS, type SocialLinkId } from "@/lib/site";
import { IconFacebook, IconWhatsApp } from "./Icons";

const ICONS: Record<SocialLinkId, typeof IconFacebook> = {
  facebook: IconFacebook,
  whatsapp: IconWhatsApp,
};

/**
 * Brand tint on hover/active only; the resting state uses the theme tokens
 * (card / line / ink-2), so the buttons follow light and dark mode without
 * any extra CSS. Dark variants keep the brand colour readable on the dark
 * card surface.
 */
const HOVER: Record<SocialLinkId, string> = {
  facebook:
    "hover:border-[#1877f2] hover:bg-[#1877f2]/10 hover:text-[#1877f2] dark:hover:text-[#6aa9ff] active:border-[#1877f2] active:text-[#1877f2] dark:active:text-[#6aa9ff]",
  whatsapp:
    "hover:border-[#25d366] hover:bg-[#25d366]/15 hover:text-[#128c4a] dark:hover:text-[#25d366] active:border-[#25d366] active:text-[#128c4a] dark:active:text-[#25d366]",
};

/**
 * Social links for the header and footer (Facebook today; WhatsApp once
 * the channel exists — see the TODO in lib/site.ts).
 *
 * URLs come from SOCIAL_LINKS in lib/site.ts — the single place to edit
 * the profile/channel URLs.
 *
 * Plain <a> elements, never next/link: these are external destinations, so
 * there is nothing to prefetch (keeps the PR #47 prefetch diet intact).
 * 44px targets, visible focus ring, and an aria-label that names the
 * destination and warns about the new tab.
 */
export function SocialLinks({
  className = "",
  showLabels = false,
}: {
  className?: string;
  /** Icon + text pills (mobile menu); icon-only circles otherwise. */
  showLabels?: boolean;
}) {
  return (
    <ul aria-label="EverydayNaira on social media" className={`flex items-center gap-2 ${className}`}>
      {SOCIAL_LINKS.map((link) => {
        const Icon = ICONS[link.id];
        return (
          <li key={link.id}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.ariaLabel}
              title={link.ariaLabel}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-card text-ink-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-deep ${
                showLabels ? "px-4 text-sm font-semibold" : "h-11 w-11"
              } ${HOVER[link.id]}`}
            >
              <Icon size={18} />
              {showLabels && <span>{link.label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
