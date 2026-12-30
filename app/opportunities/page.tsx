import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { OpportunitiesDatabase } from "@/components/OpportunitiesDatabase";
import { OPPORTUNITY_DATABASE } from "@/lib/opportunities";
import { absUrl, ogFor } from "@/lib/site";

const TITLE = "Grants and opportunities in Nigeria — deadlines and scam checks";
const DESCRIPTION =
  "Find Nigerian grants and programmes for you, check deadlines, spot scam messages, and sign up for deadline reminders.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/opportunities/" },
  ...ogFor("opportunities", "Grants and opportunities in Nigeria", {
    path: "/opportunities/",
    title: TITLE,
    description: DESCRIPTION,
  }),
};

export default function Page() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs items={[{ name: "Opportunities", href: "/opportunities/" }]} />
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": absUrl("/opportunities/#webpage"),
          url: absUrl("/opportunities/"),
          name: TITLE,
          description: DESCRIPTION,
          inLanguage: "en-NG",
          isPartOf: { "@id": absUrl("/#website") },
          mainEntity: {
            "@type": "ItemList",
            name: "Grants and programmes checked by EverydayNaira",
            itemListElement: OPPORTUNITY_DATABASE.map((x, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: x.title,
              url: absUrl(x.href),
            })),
          },
        }}
      />
      <OpportunitiesDatabase />
    </>
  );
}
