import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectDB } from "@/lib/db";
import { requireMatch } from "@/lib/match";
import { User } from "@/models/User";
import { Banter } from "@/models/Banter";
import { MotmVote } from "@/models/MotmVote";
import { avgNumber, defaultOvr } from "@/lib/fifa";
import { oneRatingPerReviewer } from "@/lib/ratings";
import { findRatings } from "@/lib/ratings-query";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();
    const match = await requireMatch();

    const [users, predictions, banter, motmVotes] = await Promise.all([
      User.find().sort({ createdAt: -1 }).limit(200).lean(),
      findRatings({ matchId: match.id }),
      Banter.find({ matchId: match.id }).sort({ createdAt: -1 }).limit(100).lean(),
      MotmVote.find({ matchId: match.id }).sort({ updatedAt: -1 }).lean(),
    ]);

    const playerName = new Map<string, { name: string; teamKey: string; teamName: string; position: string }>();
    for (const team of match.teams) {
      for (const pl of team.players) {
        playerName.set(pl.id, {
          name: pl.name,
          teamKey: team.key,
          teamName: team.name,
          position: pl.position,
        });
      }
    }

    // Player rating rollup — sum of what each person gave, over how many people
    const byPlayer = new Map<string, number[]>();
    for (const p of oneRatingPerReviewer(
      predictions.map((p) => ({ ...p, userId: p.userId.toString() }))
    )) {
      const list = byPlayer.get(p.playerId) ?? [];
      list.push(p.ovr);
      byPlayer.set(p.playerId, list);
    }
    const playerRatings = [...byPlayer.entries()]
      .map(([playerId, ovrs]) => {
        const meta = playerName.get(playerId);
        return {
          playerId,
          name: meta?.name ?? playerId,
          teamKey: meta?.teamKey ?? "green",
          teamName: meta?.teamName ?? "",
          position: meta?.position ?? "",
          count: ovrs.length,
          avgOvr: avgNumber(ovrs),
        };
      })
      .filter((r) => r.count > 0 && r.avgOvr != null)
      .sort((a, b) => (b.avgOvr ?? 0) - (a.avgOvr ?? 0) || b.count - a.count);

    // MOTM leaderboard
    const motmTally = new Map<string, number>();
    for (const v of motmVotes) {
      motmTally.set(v.playerId, (motmTally.get(v.playerId) ?? 0) + 1);
    }
    const motmLeaderboard = [...motmTally.entries()]
      .map(([playerId, votes]) => {
        const meta = playerName.get(playerId);
        return {
          playerId,
          name: meta?.name ?? playerId,
          teamKey: meta?.teamKey ?? "green",
          teamName: meta?.teamName ?? "",
          position: meta?.position ?? "",
          votes,
        };
      })
      .sort((a, b) => b.votes - a.votes);

    // Same rule as the pitch: review average where one exists, default 70
    // otherwise, so admin and match centre always show the same number.
    const teamStats = match.teams.map((team) => {
      const ovrs = team.players.map((pl) => {
        const row = playerRatings.find((r) => r.playerId === pl.id);
        return row?.avgOvr ?? defaultOvr(pl.position);
      });
      return {
        key: team.key,
        name: team.name,
        formation: team.formation,
        playerCount: team.players.length,
        ratedCount: team.players.filter((pl) =>
          playerRatings.some((r) => r.playerId === pl.id)
        ).length,
        avgOvr: avgNumber(ovrs),
        motmVotes: team.players.reduce(
          (sum, pl) => sum + (motmTally.get(pl.id) ?? 0),
          0
        ),
      };
    });

    return NextResponse.json({
      match: {
        id: match.id,
        title: match.title,
        teams: teamStats,
      },
      stats: {
        users: users.length,
        predictions: predictions.length,
        banter: banter.length,
        motmVotes: motmVotes.length,
        uniquePredictors: new Set(predictions.map((p) => p.userId.toString())).size,
        uniqueMotmVoters: new Set(motmVotes.map((v) => v.userId.toString())).size,
      },
      motm: {
        leaderboard: motmLeaderboard,
        votes: motmVotes.map((v) => ({
          id: v._id.toString(),
          playerId: v.playerId,
          playerName: playerName.get(v.playerId)?.name ?? v.playerId,
          teamKey: v.teamKey,
          teamName: playerName.get(v.playerId)?.teamName ?? "",
          userId: v.userId.toString(),
          username: v.username,
          createdAt: v.updatedAt.toISOString(),
        })),
      },
      predictions: predictions.map((p) => ({
        id: p._id.toString(),
        playerId: p.playerId,
        playerName: playerName.get(p.playerId)?.name ?? p.playerId,
        position: playerName.get(p.playerId)?.position ?? "",
        teamKey: p.teamKey,
        teamName: playerName.get(p.playerId)?.teamName ?? "",
        userId: p.userId.toString(),
        username: p.username,
        ovr: p.ovr,
        stats: p.stats,
        note: p.note,
        createdAt: p.updatedAt.toISOString(),
      })),
      playerRatings,
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        username: u.username,
        email: u.email,
        createdAt: u.createdAt?.toISOString?.() ?? null,
      })),
      banter: banter.map((b) => ({
        id: b._id.toString(),
        username: b.username,
        body: b.body,
        createdAt: b.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to load admin overview" }, { status: 500 });
  }
}
