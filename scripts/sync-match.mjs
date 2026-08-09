/**
 * Push the announced PH Pitch XIs into MongoDB so Match Centre matches the landing page.
 *
 *   node --env-file=.env.local scripts/sync-match.mjs
 */
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI. Run with: node --env-file=.env.local scripts/sync-match.mjs");
  process.exit(1);
}

const PlayerSpotSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    position: String,
    x: Number,
    y: Number,
  },
  { _id: false }
);

const BenchPlayerSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
  },
  { _id: false }
);

const TeamSchema = new mongoose.Schema(
  {
    key: String,
    name: String,
    formation: String,
    jerseyColor: String,
    jerseyAccent: String,
    gkColor: String,
    titleColor: String,
    players: [PlayerSpotSchema],
    subs: [BenchPlayerSchema],
  },
  { _id: false }
);

const MatchSchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true },
    title: String,
    teams: [TeamSchema],
  },
  { timestamps: true }
);

const Match = mongoose.models.Match || mongoose.model("Match", MatchSchema);

// Keep in lockstep with src/lib/ph-lineups.ts (duplicated here so the script stays plain ESM).
const FORMATION_433 = [
  { x: 50, y: 88 },
  { x: 12, y: 68 },
  { x: 35, y: 70 },
  { x: 65, y: 70 },
  { x: 88, y: 68 },
  { x: 24, y: 44 },
  { x: 50, y: 46 },
  { x: 76, y: 44 },
  { x: 18, y: 18 },
  { x: 50, y: 12 },
  { x: 82, y: 18 },
];

function eleven(players) {
  return players.map((player, index) => ({
    ...player,
    x: FORMATION_433[index].x,
    y: FORMATION_433[index].y,
  }));
}

const teams = [
  {
    key: "green",
    name: "TEAM GREEN",
    formation: "4-3-3",
    jerseyColor: "#8BE02A",
    jerseyAccent: "#0B0B0B",
    gkColor: "#8A8F98",
    titleColor: "#1A2B3A",
    players: eleven([
      { id: "g-gk", name: "Keeper A", position: "GK" },
      { id: "b-cm-c", name: "Dorka", position: "LB" },
      { id: "g-cb-l", name: "Koffi", position: "CB" },
      { id: "b-cb-r", name: "Bellingham", position: "CB" },
      { id: "g-rb", name: "ATB", position: "RB" },
      { id: "g-cm-pie", name: "Pie Alban", position: "CM" },
      { id: "g-lb", name: "Dennar", position: "CM" },
      { id: "g-cm-r", name: "Chris", position: "CM" },
      { id: "g-rw", name: "Bright", position: "LW" },
      { id: "b-cf", name: "Hart", position: "CF" },
      { id: "g-cm-l", name: "Japhet", position: "RW" },
    ]),
    subs: [
      { id: "g-sub-opobo", name: "Opobo" },
      { id: "g-sub-police", name: "Police" },
      { id: "g-sub-caleb", name: "Caleb" },
      { id: "g-sub-steven", name: "Steven" },
      { id: "g-sub-jacob", name: "Jacob" },
    ],
  },
  {
    key: "blue",
    name: "TEAM BLUE",
    formation: "4-3-3",
    jerseyColor: "#1B5FD4",
    jerseyAccent: "#0B0B0B",
    gkColor: "#F5A623",
    titleColor: "#0D2B6B",
    players: eleven([
      { id: "b-gk", name: "Keeper B", position: "GK" },
      { id: "b-lb", name: "ODU", position: "LB" },
      { id: "b-cb-l", name: "James", position: "CB" },
      { id: "g-cb-r", name: "AY", position: "CB" },
      { id: "b-rb", name: "Tom", position: "RB" },
      { id: "b-cm-l", name: "George", position: "CM" },
      { id: "g-cm-c", name: "Oriji", position: "CM" },
      { id: "b-cm-r", name: "Danny", position: "CM" },
      { id: "b-lw", name: "Keri", position: "LW" },
      { id: "g-cf", name: "Tochukwu", position: "CF" },
      { id: "g-lw", name: "Bliss", position: "RW" },
    ]),
    subs: [
      { id: "b-sub-osimen", name: "Osimen" },
      { id: "b-sub-chris-victory", name: "Chris Victory" },
      { id: "b-sub-cherish", name: "Cherish" },
      { id: "b-sub-manson", name: "Manson" },
      { id: "b-sub-ekini", name: "Ekini" },
    ],
  },
];

await mongoose.connect(MONGODB_URI);
const doc = await Match.findOneAndUpdate(
  { slug: "friendly-green-vs-blue" },
  {
    $set: {
      slug: "friendly-green-vs-blue",
      title: "Team Green vs Team Blue",
      teams,
    },
  },
  { upsert: true, returnDocument: "after" }
);

console.log(`Synced match "${doc.slug}"`);
for (const team of doc.teams) {
  const bench = (team.subs ?? []).map((p) => p.name).join(", ") || "(none)";
  console.log(
    `  ${team.name}: ${team.players.map((p) => p.name).join(", ")}`
  );
  console.log(`    Subs: ${bench}`);
}
await mongoose.disconnect();
