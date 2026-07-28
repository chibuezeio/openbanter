import { connectDB } from "@/lib/db";
import { Match } from "@/models/Match";
import { DEFAULT_MATCH } from "@/lib/seed-data";

export async function ensureDefaultMatch() {
  await connectDB();
  const existing = await Match.findOne({ slug: DEFAULT_MATCH.id });
  if (existing) {
    // Keep lineup editable in code during early setup — sync seed into DB.
    existing.title = DEFAULT_MATCH.title;
    existing.teams = DEFAULT_MATCH.teams as typeof existing.teams;
    await existing.save();
    return {
      id: existing.slug,
      title: existing.title,
      teams: existing.teams,
    };
  }

  const created = await Match.create({
    slug: DEFAULT_MATCH.id,
    title: DEFAULT_MATCH.title,
    teams: DEFAULT_MATCH.teams,
  });

  return {
    id: created.slug,
    title: created.title,
    teams: created.teams,
  };
}
