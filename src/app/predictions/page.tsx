import type { Metadata } from "next";
import { getMatch } from "@/lib/match";
import { PredictionsBoard } from "@/components/predictions/PredictionsBoard";

export const metadata: Metadata = {
  title: "Predictions · Lineup Banter",
  description:
    "Every rating the squad submitted, plus the live Player of the Match ballot.",
};

export default async function PredictionsPage() {
  const match = await getMatch();

  if (!match) {
    return (
      <main style={{ padding: 32, maxWidth: 560, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "0.04em" }}>
          NO MATCH SET UP YET
        </h1>
        <p style={{ color: "#5A6B85" }}>
          Predictions appear here once a lineup exists in the database.
        </p>
      </main>
    );
  }

  return <PredictionsBoard match={match} />;
}
