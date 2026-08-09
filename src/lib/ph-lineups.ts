import type { BenchPlayer, PlayerSpot, PositionCode, TeamLineup } from "@/types";
import { FORMATIONS } from "@/lib/formations";

type NamedPlayer = {
  /** Stable id so ratings follow the person when they switch shirts. */
  id: string;
  name: string;
  position: PositionCode;
};

/**
 * Build a 4-3-3 XI in the same coordinate space as the Match Centre pitch:
 * GK → back four (L→R) → mid three → front three.
 */
function eleven(players: NamedPlayer[]): PlayerSpot[] {
  const slots = FORMATIONS["4-3-3"];
  return players.map((player, index) => ({
    id: player.id,
    name: player.name,
    position: player.position,
    x: slots[index]!.x,
    y: slots[index]!.y,
  }));
}

function bench(players: { id: string; name: string }[]): BenchPlayer[] {
  return players.map((p) => ({ id: p.id, name: p.name }));
}

/** Announced XIs for next week's PH Pitch fixture — single source for landing + Match Centre. */
export const PH_TEAMS: TeamLineup[] = [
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
    subs: bench([
      { id: "g-sub-opobo", name: "Opobo" },
      { id: "g-sub-police", name: "Police" },
      { id: "g-sub-caleb", name: "Caleb" },
      { id: "g-sub-steven", name: "Steven" },
      { id: "g-sub-jacob", name: "Jacob" },
    ]),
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
    subs: bench([
      { id: "b-sub-osimen", name: "Osimen" },
      { id: "b-sub-chris-victory", name: "Chris Victory" },
      { id: "b-sub-cherish", name: "Cherish" },
      { id: "b-sub-manson", name: "Manson" },
      { id: "b-sub-ekini", name: "Ekini" },
    ]),
  },
];
