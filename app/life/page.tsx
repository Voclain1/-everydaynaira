import type { Metadata } from "next";
import { PlaceIndex } from "@/components/PlacePages";
import { LIFE } from "@/lib/places";
import { ogFor } from "@/lib/site";

export const metadata: Metadata = {
  title: "Money by Life Stage in Nigeria: Student, NYSC, Trader, Parent",
  description: "Money by life stage in Nigeria: NELFUND and JAMB deadlines, NYSC allowance planning, trader true profit, parent school fees, worked examples and grants.",
  alternates: { canonical: "/life/" },
  ...ogFor("life", "Money by life stage in Nigeria"),
};

export default function Life() {
  return <PlaceIndex title="Money by life stage" intro="A student, a corps member, a trader and a parent do not face the same money problems or deadlines. Pick your stage for dated snapshots, worked examples, step-by-step plans, checklists, calculators and safe next steps in plain words." pages={LIFE} base="/life/" />;
}
