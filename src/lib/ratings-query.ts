import { Prediction, type IPrediction } from "@/models/Prediction";

/** Generous ceiling — 22 players deep into three figures of reviewers each. */
const DEFAULT_LIMIT = 5000;

/**
 * Every rating for the filter, newest first, with at most one row per reviewer
 * per player. Averages are taken over people, so a reviewer with leftover
 * duplicate rows must not be counted twice — and unlike a plain `find().limit()`
 * nothing gets truncated out of the middle of a busy match, which would quietly
 * shift every average.
 */
export async function findRatings(
  filter: { matchId: string; playerId?: string },
  limit = DEFAULT_LIMIT
): Promise<IPrediction[]> {
  return Prediction.aggregate<IPrediction>([
    { $match: filter },
    { $sort: { updatedAt: -1 } },
    {
      $group: {
        _id: { playerId: "$playerId", userId: "$userId" },
        doc: { $first: "$$ROOT" },
      },
    },
    { $replaceRoot: { newRoot: "$doc" } },
    { $sort: { updatedAt: -1 } },
    { $limit: limit },
  ]);
}
