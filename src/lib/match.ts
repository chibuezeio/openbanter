import { connectDB } from "@/lib/db";
import { Match } from "@/models/Match";
import { DEFAULT_MATCH } from "@/lib/seed-data";
import type { MatchData } from "@/types";

/**
 * Read the live match from MongoDB. Strictly read-only: nothing is created,
 * updated or seeded here, so the database stays the single source of truth
 * for the lineup. Returns null when the match row is missing.
 */
export async function getMatch(): Promise<MatchData | null> {
  await connectDB();
  const existing = await Match.findOne({ slug: DEFAULT_MATCH.id }).lean();
  if (!existing) return null;
  return {
    id: existing.slug,
    title: existing.title,
    teams: (existing.teams as MatchData["teams"]).map((team) => ({
      ...team,
      subs: team.subs ?? [],
    })),
  };
}

export class MatchNotFoundError extends Error {
  constructor() {
    super(
      `No match found for "${DEFAULT_MATCH.id}". Seeding is disabled, so the lineup must be created directly in MongoDB.`
    );
    this.name = "MatchNotFoundError";
  }
}

/** Same as getMatch but throws instead of returning null, for API routes. */
export async function requireMatch(): Promise<MatchData> {
  const match = await getMatch();
  if (!match) throw new MatchNotFoundError();
  return match;
}
