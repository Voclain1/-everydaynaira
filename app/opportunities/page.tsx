import type { Metadata } from "next";
import { OpportunitiesDatabase } from "@/components/OpportunitiesDatabase";
export const metadata: Metadata = {
  title: "Grants and opportunities in Nigeria — deadlines and scam checks",
  description: "Find Nigerian grants and programmes for you, check deadlines, spot scam messages, and sign up for deadline reminders.",
  alternates: { canonical: "/opportunities/" },
};
export default function Page() { return <OpportunitiesDatabase />; }
