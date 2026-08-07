import type { Metadata } from "next";
import { PhPitchLanding } from "@/components/landing/PhPitchLanding";

export const metadata: Metadata = {
  title: "PH Pitch",
  description:
    "Green vs Blue next week — starting XIs announced, transfer news, and the Match Centre.",
};

export default function HomePage() {
  return <PhPitchLanding />;
}
