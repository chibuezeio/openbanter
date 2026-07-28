import { NextResponse } from "next/server";
import { ensureDefaultMatch } from "@/lib/match";

export async function GET() {
  try {
    const match = await ensureDefaultMatch();
    return NextResponse.json(match);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not load match. Check MongoDB connection.",
      },
      { status: 500 }
    );
  }
}
