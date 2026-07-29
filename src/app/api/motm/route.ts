import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { requireMatch } from "@/lib/match";
import { MotmVote } from "@/models/MotmVote";

const schema = z.object({
  matchId: z.string().min(1),
  playerId: z.string().min(1),
  teamKey: z.enum(["green", "blue"]),
});

function serialize(r: {
  _id: { toString(): string };
  matchId: string;
  playerId: string;
  teamKey: string;
  userId: { toString(): string };
  username: string;
  updatedAt: Date;
}) {
  return {
    id: r._id.toString(),
    matchId: r.matchId,
    playerId: r.playerId,
    teamKey: r.teamKey,
    userId: r.userId.toString(),
    username: r.username,
    createdAt: r.updatedAt.toISOString(),
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const matchId = searchParams.get("matchId");
    if (!matchId) {
      return NextResponse.json({ error: "matchId required" }, { status: 400 });
    }

    await connectDB();
    const rows = await MotmVote.find({ matchId }).sort({ updatedAt: -1 }).lean();
    const votes = rows.map((r) => serialize(r as never));

    const tally = new Map<string, { playerId: string; teamKey: string; votes: number }>();
    for (const v of votes) {
      const cur = tally.get(v.playerId);
      if (cur) cur.votes += 1;
      else tally.set(v.playerId, { playerId: v.playerId, teamKey: v.teamKey, votes: 1 });
    }
    const leaderboard = [...tally.values()].sort((a, b) => b.votes - a.votes);

    const session = await auth();
    const mine = session?.user?.id
      ? votes.find((v) => v.userId === session.user.id) ?? null
      : null;

    return NextResponse.json({ votes, leaderboard, mine, total: votes.length });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to load MOTM votes" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const body = schema.parse(await req.json());
    await connectDB();

    const match = await requireMatch();
    if (match.id !== body.matchId) {
      return NextResponse.json({ error: "Unknown match" }, { status: 400 });
    }

    const spot = match.teams
      .flatMap((t) => t.players.map((p) => ({ ...p, teamKey: t.key })))
      .find((p) => p.id === body.playerId);
    if (!spot) {
      return NextResponse.json({ error: "Player not in lineup" }, { status: 400 });
    }

    const doc = await MotmVote.findOneAndUpdate(
      { matchId: body.matchId, userId: session.user.id },
      {
        $set: {
          matchId: body.matchId,
          playerId: body.playerId,
          teamKey: body.teamKey,
          userId: session.user.id,
          username: session.user.username || session.user.name || "player",
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json(serialize(doc as never));
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to save MOTM vote" }, { status: 500 });
  }
}
