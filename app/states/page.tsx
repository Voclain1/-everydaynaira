import type { Metadata } from "next";
import { PlaceIndex } from "@/components/PlacePages";
import { STATES } from "@/lib/places";
import { ogFor } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cost of Living by State in Nigeria: Lagos, Abuja, Rivers, Kano",
  description: "Cost of living by state in Nigeria: rent, transport, food prices, school fees, dated snapshots, worked examples and grants for Lagos, Abuja, Rivers and Kano.",
  alternates: { canonical: "/states/" },
  ...ogFor("states", "Money by state in Nigeria"),
};

export default function States() {
  return <PlaceIndex title="Money by state" intro="Rent, transport, food and fees are not the same in every place, and a cheap rent can hide a costly year. Start with your state for dated snapshots, worked examples, step-by-step plans, checklists and links to guides, calculators and grants." pages={STATES} base="/states/" />;
}
