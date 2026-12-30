import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Barlow_Condensed, Barlow } from "next/font/google";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-barlow",
  display: "swap",
});
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { InstallPrompt } from "@/components/InstallPrompt";
import { PushPopup } from "@/components/PushPopup";
import { ChristmasPopup } from "@/components/ChristmasPopup";
import { Preloader } from "@/components/Preloader";
import { TodayTicker } from "@/components/TodayTicker";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { MobileNav } from "@/components/MobileNav";
import { JsonLd } from "@/components/JsonLd";
import { ThirdParty } from "@/components/ThirdParty";
import { SITE, absUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} - ${SITE.tagline}`, template: `%s - ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] },
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: absUrl("/"), siteName: SITE.name, locale: SITE.locale, title: `${SITE.name} - ${SITE.tagline}`, description: SITE.description, images: [{ url: "/og/home/", width: 1200, height: 630, alt: SITE.tagline }] },
  twitter: { card: "summary_large_image", images: ["/og/home/"] },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F2ED" },
    { media: "(prefers-color-scheme: dark)", color: "#10161C" },
  ],
};

/**
 * Runs before first paint: applies the reader's saved theme (or the
 * OS setting when they chose System / have not chosen) so dark-mode
 * readers never see a light flash. Keep in sync with
 * components/ThemeSwitcher.tsx.
 */
const THEME_SCRIPT = `(function(){try{var p=localStorage.getItem("everydaynaira-theme");if(p!=="light"&&p!=="dark")p="system";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.theme=d?"dark":"light";r.dataset.themePreference=p;r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable} ${barlowCondensed.variable} ${barlow.variable}`}>
      <body className="min-h-screen">
        {/* RSS autodiscovery lives here, not in metadata.alternates: every
            page sets its own canonical, which replaces the layout
            alternates object and would drop the feed link. */}
        <link rel="alternate" type="application/rss+xml" title={SITE.name} href="/feed.xml" />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-lime focus:text-on-lime focus:px-4 focus:py-2">
          Skip to content
        </a>
        <Preloader />
        <Header />
        <TodayTicker />
        <main id="main">{children}</main>
        <Footer />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": absUrl("/#organization"),
                name: SITE.name,
                alternateName: SITE.legalName,
                url: absUrl("/"),
                description: SITE.description,
                slogan: SITE.tagline,
                // The existing square raster mark; search engines
                // handle a real image file more reliably than the
                // wordmark drawing.
                logo: {
                  "@type": "ImageObject",
                  url: absUrl("/icon-512.png"),
                  width: 512,
                  height: 512,
                },
                image: absUrl("/icon-512.png"),
                email: SITE.email,
                founder: { "@id": absUrl("/authors/#founder-editor") },
                sameAs: ["https://www.facebook.com/everydaynaira"],
              },
              {
                "@type": "WebSite",
                "@id": absUrl("/#website"),
                url: absUrl("/"),
                name: SITE.name,
                publisher: { "@id": absUrl("/#organization") },
                inLanguage: "en-NG",
              },
            ],
          }}
        />
        <ThirdParty />
        <ServiceWorkerRegister />
        <ThemeSwitcher />
        <MobileNav />
        <InstallPrompt />
        <CookieConsent />
        <PushPopup />
        <ChristmasPopup />
      </body>
    </html>
  );
}

