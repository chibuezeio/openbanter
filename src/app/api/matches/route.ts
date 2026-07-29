import { NextResponse } from "next/server";
import { getMatch } from "@/lib/match";

export async function GET() {
  try {
    const match = await getMatch();
    if (!match) {
      return NextResponse.json(
        { error: "No match is set up yet." },
        { status: 404 }
      );
    }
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
