import type { Metadata } from "next";
import { PlaceIndex } from "@/components/PlacePages";
import { STATES } from "@/lib/places";
import { ogFor } from "@/lib/site";

export const metadata: Metadata = {
  title: "Money by State in Nigeria: Lagos, Abuja, Rivers and Kano",
  description: "Money help by place: rent, transport, food, school fees, grants, calculators and bank help for Lagos, Abuja, Rivers and Kano. Checked 26 December 2026.",
  alternates: { canonical: "/states/" },
  ...ogFor("states", "Money by state in Nigeria"),
};

export default function States() {
  return <PlaceIndex title="Money by state" intro="Rent, transport, food and fees are not the same in every place. Start with your state, check what is current, then use the guides, calculators and grants linked from each page." pages={STATES} base="/states/" />;
}
