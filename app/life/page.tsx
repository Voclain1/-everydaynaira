import type { Metadata } from "next";
import { PlaceIndex } from "@/components/PlacePages";
import { LIFE } from "@/lib/places";
import { ogFor } from "@/lib/site";

export const metadata: Metadata = {
  title: "Money by Life Stage: Student, NYSC, Trader and Parent",
  description: "Money help by life stage in Nigeria: student deadlines, NYSC planning, trader profit and parent school-fee planning. Checked 26 December 2026.",
  alternates: { canonical: "/life/" },
  ...ogFor("life", "Money by life stage in Nigeria"),
};

export default function Life() {
  return <PlaceIndex title="Money by life stage" intro="A student, a corps member, a trader and a parent do not face the same money problems. Pick your stage and get deadlines, checklists, calculators and safe next steps in plain words." pages={LIFE} base="/life/" />;
}
