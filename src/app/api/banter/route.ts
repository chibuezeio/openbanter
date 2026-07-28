import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Banter } from "@/models/Banter";

const schema = z.object({
  matchId: z.string().min(1),
  body: z.string().trim().min(1).max(500),
});

export async function GET(req: Request) {
  try {
    const matchId = new URL(req.url).searchParams.get("matchId");
    if (!matchId) {
      return NextResponse.json({ error: "matchId required" }, { status: 400 });
    }

    await connectDB();
    const rows = await Banter.find({ matchId }).sort({ createdAt: -1 }).limit(80).lean();

    return NextResponse.json(
      rows.map((r) => ({
        id: r._id.toString(),
        matchId: r.matchId,
        userId: r.userId.toString(),
        username: r.username,
        body: r.body,
        createdAt: r.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to load banter" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const data = schema.parse(await req.json());
    await connectDB();

    const doc = await Banter.create({
      matchId: data.matchId,
      userId: session.user.id,
      username: session.user.username || session.user.name || "player",
      body: data.body,
    });

    return NextResponse.json({
      id: doc._id.toString(),
      matchId: doc.matchId,
      userId: doc.userId.toString(),
      username: doc.username,
      body: doc.body,
      createdAt: doc.createdAt.toISOString(),
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to post banter" }, { status: 500 });
  }
}
