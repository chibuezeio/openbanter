import type { MatchData } from "@/types";
import { PH_TEAMS } from "@/lib/ph-lineups";

/** Default match — same announced XIs as the PH Pitch landing page. */
export const DEFAULT_MATCH: MatchData = {
  id: "friendly-green-vs-blue",
  title: "Team Green vs Team Blue",
  teams: PH_TEAMS,
};
