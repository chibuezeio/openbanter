import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Prediction } from "@/models/Prediction";
import { computeOvr, normalizeAttrs, safeAttr } from "@/lib/fifa";
import { requireMatch } from "@/lib/match";
import { findRatings } from "@/lib/ratings-query";
import type { PositionCode } from "@/types";

const attrValue = z.number().int().min(40).max(99);

const outfieldSchema = z.object({
  pac: attrValue,
  sho: attrValue,
  pas: attrValue,
  dri: attrValue,
  def: attrValue,
  phy: attrValue,
});

const gkSchema = z.object({
  div: attrValue,
  han: attrValue,
  kic: attrValue,
  ref: attrValue,
  spd: attrValue,
  pos: attrValue,
});

const schema = z.object({
  matchId: z.string().min(1),
  playerId: z.string().min(1),
  teamKey: z.enum(["green", "blue"]),
  stats: z.object({
    goals: z.number().int().min(0).max(20),
    assists: z.number().int().min(0).max(20),
    tackles: z.number().int().min(0).max(50),
    saves: z.number().int().min(0).max(50),
  }),
  fifaAttrs: z.union([outfieldSchema, gkSchema]),
  ovr: z.number().int().min(40).max(99),
  note: z.string().max(280).optional(),
});

function serialize(r: {
  _id: { toString(): string };
  matchId: string;
  playerId: string;
  teamKey: string;
  userId: { toString(): string };
  username: string;
  stats: { goals: number; assists: number; tackles: number; saves: number };
  fifaAttrs: Record<string, number>;
  ovr: number;
  note?: string;
  updatedAt: Date;
}) {
  return {
    id: r._id.toString(),
    matchId: r.matchId,
    playerId: r.playerId,
    teamKey: r.teamKey,
    userId: r.userId.toString(),
    username: r.username,
    stats: r.stats,
    fifaAttrs: r.fifaAttrs ?? {},
    ovr: r.ovr,
    note: r.note,
    createdAt: r.updatedAt.toISOString(),
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const matchId = searchParams.get("matchId");
    const playerId = searchParams.get("playerId");
    if (!matchId) {
      return NextResponse.json({ error: "matchId required" }, { status: 400 });
    }

    await connectDB();
    const rows = await findRatings({
      matchId,
      ...(playerId ? { playerId } : {}),
    });

    return NextResponse.json(rows.map((r) => serialize(r as never)));
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to load predictions" }, { status: 500 });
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

    // Resolve position so we can sanitize attrs / recompute OVR server-side
    const match = await requireMatch();
    const spot = match.teams
      .flatMap((t: { key: string; players: { id: string; position: string }[] }) =>
        t.players.map((p) => ({ ...p, teamKey: t.key }))
      )
      .find((p: { id: string; position: string }) => p.id === body.playerId);
    const position = (spot?.position ?? "CM") as PositionCode;
    const cleanAttrs = normalizeAttrs(
      position,
      body.fifaAttrs as Record<string, unknown>
    );
    const cleanOvr = safeAttr(
      Number.isFinite(body.ovr) ? body.ovr : computeOvr(position, cleanAttrs),
      computeOvr(position, cleanAttrs)
    );

    const key = {
      matchId: body.matchId,
      playerId: body.playerId,
      userId: session.user.id,
    };
    const update = {
      $set: {
        ...key,
        teamKey: body.teamKey,
        username: session.user.username || session.user.name || "player",
        stats: body.stats,
        fifaAttrs: cleanAttrs,
        ovr: cleanOvr,
        note: body.note?.trim() || undefined,
      },
      $unset: { ability: "" },
    };

    let doc;
    try {
      doc = await Prediction.findOneAndUpdate(key, update, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      });
    } catch (err) {
      // Two saves from the same person racing each other: one insert wins the
      // unique index, the other rewrites that row rather than adding a second
      // rating, which would let one person weight the average twice.
      if ((err as { code?: number } | null)?.code !== 11000) throw err;
      doc = await Prediction.findOneAndUpdate(key, update, { new: true });
    }

    return NextResponse.json(serialize(doc as never));
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to save prediction" }, { status: 500 });
  }
}
