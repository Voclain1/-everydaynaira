import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/**
 * Web app manifest: the PWA groundwork for the EverydayNaira app.
 * Icons: PNG at 192px and 512px (plus a maskable 512px) rendered from
 * app/icon.svg, which stays listed for browsers that prefer SVG.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.description,
    start_url: "/?source=pwa",
    categories: ["finance", "education"],
    shortcuts: [
      { name: "Daily check-in", url: "/dashboard/", description: "Today's money check-in and your streak" },
      { name: "Calculators", url: "/tools/", description: "Budget, loan, PAYE and savings calculators" },
      { name: "Guides", url: "/guides/", description: "Plain-English money guides for Nigerians" },
    ],
    scope: "/",
    display: "standalone",
    background_color: "#f3f2ed",
    theme_color: "#f3f2ed",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
