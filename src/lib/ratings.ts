import type {
  FifaAttrs,
  MatchData,
  PlayerRatingSummary,
  PlayerSpot,
  PredictionItem,
  TeamKey,
  TeamStrength,
} from "@/types";
import {
  avgNumber,
  communityAttrs,
  communityOvr,
  defaultAttrs,
  defaultOvr,
  normalizeAttrs,
} from "@/lib/fifa";

export type RatingLike = {
  playerId: string;
  userId: string;
  ovr: number;
  fifaAttrs?: Record<string, number> | FifaAttrs | null;
  createdAt?: string | Date;
};

function ratingTime(r: RatingLike): number {
  if (!r.createdAt) return 0;
  const t = new Date(r.createdAt).getTime();
  return Number.isFinite(t) ? t : 0;
}

/**
 * A player's rating is the average across *people*, so each reviewer counts
 * once per player. Only their newest rating survives — repeat rows from before
 * the one-per-reviewer rule (or a save that raced the unique index) would
 * otherwise let one person weight the average several times over.
 */
export function oneRatingPerReviewer<T extends RatingLike>(ratings: T[]): T[] {
  const newest = new Map<string, T>();
  for (const r of ratings) {
    if (!Number.isFinite(r.ovr) || !r.fifaAttrs) continue;
    const key = `${r.playerId}::${r.userId}`;
    const current = newest.get(key);
    if (!current || ratingTime(r) > ratingTime(current)) newest.set(key, r);
  }
  return [...newest.values()];
}

/** Group ratings by player, one per reviewer. */
function ratingsByPlayer<T extends RatingLike>(ratings: T[]): Map<string, T[]> {
  const byPlayer = new Map<string, T[]>();
  for (const r of oneRatingPerReviewer(ratings)) {
    const list = byPlayer.get(r.playerId) ?? [];
    list.push(r);
    byPlayer.set(r.playerId, list);
  }
  return byPlayer;
}

/**
 * Per-player and per-team rollups off the same rule everywhere: sum the
 * ratings from the people who reviewed a player and divide by how many there
 * were. Unreviewed players sit on the default stat sheet (every stat 70).
 */
export function summarizeRatings(
  match: MatchData,
  ratings: PredictionItem[]
): {
  averages: Map<string, PlayerRatingSummary>;
  teamStrengths: TeamStrength[];
  reviewedPlayerIds: Set<string>;
} {
  const byPlayer = ratingsByPlayer(ratings);

  const playerMeta = new Map<
    string,
    { teamKey: TeamKey; position: PlayerSpot["position"] }
  >();
  for (const team of match.teams) {
    for (const pl of team.players) {
      playerMeta.set(pl.id, { teamKey: team.key, position: pl.position });
    }
  }

  const averages = new Map<string, PlayerRatingSummary>();
  playerMeta.forEach((meta, playerId) => {
    const list = byPlayer.get(playerId) ?? [];
    const ovrs = list.map((x) => x.ovr);
    const attrsList = list.map((x) =>
      normalizeAttrs(meta.position, x.fifaAttrs as Record<string, unknown>)
    );
    const avgOvr = communityOvr(ovrs);
    const avgAttrs = communityAttrs(attrsList, meta.position);
    averages.set(playerId, {
      playerId,
      teamKey: meta.teamKey,
      count: list.length,
      avgOvr,
      avgAttrs,
      displayOvr: avgOvr ?? defaultOvr(meta.position),
      displayAttrs: avgAttrs ?? defaultAttrs(meta.position),
      isDefault: avgOvr == null,
    });
  });

  const teamStrengths: TeamStrength[] = match.teams.map((team) => {
    // Team rating covers the whole XI: rating averages where they exist, the
    // 70 default for the rest, so it can't be skewed by one review.
    const ovrs = team.players
      .map((pl) => averages.get(pl.id)?.displayOvr)
      .filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    return {
      teamKey: team.key,
      avgOvr: avgNumber(ovrs),
      ratedCount: team.players.filter(
        (pl) => (averages.get(pl.id)?.count ?? 0) > 0
      ).length,
    };
  });

  return {
    averages,
    teamStrengths,
    reviewedPlayerIds: new Set(byPlayer.keys()),
  };
}
