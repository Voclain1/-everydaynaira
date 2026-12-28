import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // RSC payloads (?_rsc=) are for in-app navigation only; crawlers
        // fetching them burn ISR reads without indexing anything new.
        disallow: ["/api/", "/dashboard/", "/sign-in/", "/sign-up/", "/auth/", "/verify-email/", "/*?*_rsc=*"],
      },
    ],
    sitemap: absUrl("/sitemap.xml"),
  };
}
