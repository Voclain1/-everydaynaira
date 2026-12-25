import type { Metadata } from "next";
import { OpportunitiesDatabase } from "@/components/OpportunitiesDatabase";
export const metadata: Metadata = {
  title: "Grants and opportunities in Nigeria — deadlines and scam checks",
  description: "Filter Nigerian grants and programmes by who they are for, check honest status and deadlines, run a scam check, and opt in to deadline alerts.",
  alternates: { canonical: "/opportunities/" },
};
export default function Page() { return <OpportunitiesDatabase />; }
