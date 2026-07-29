import type { PlayerSpot } from "@/types";

/**
 * Formation presets in the same coordinate space as the saved lineup:
 * x runs 0–100 across the pitch, y runs 0 (attack) → 100 (own goal).
 *
 * Each preset lists its eleven spots goalkeeper first, then every line from
 * the back forward, left to right — the order `applyFormation` fills.
 */
export const FORMATIONS = {
  "4-3-3": [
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
  ],
  "4-4-2": [
    { x: 50, y: 88 },
    { x: 12, y: 68 },
    { x: 35, y: 70 },
    { x: 65, y: 70 },
    { x: 88, y: 68 },
    { x: 12, y: 42 },
    { x: 38, y: 46 },
    { x: 62, y: 46 },
    { x: 88, y: 42 },
    { x: 36, y: 16 },
    { x: 64, y: 16 },
  ],
  "4-2-3-1": [
    { x: 50, y: 88 },
    { x: 12, y: 68 },
    { x: 35, y: 70 },
    { x: 65, y: 70 },
    { x: 88, y: 68 },
    { x: 36, y: 54 },
    { x: 64, y: 54 },
    { x: 18, y: 30 },
    { x: 50, y: 32 },
    { x: 82, y: 30 },
    { x: 50, y: 12 },
  ],
  "4-1-4-1": [
    { x: 50, y: 88 },
    { x: 12, y: 68 },
    { x: 35, y: 70 },
    { x: 65, y: 70 },
    { x: 88, y: 68 },
    { x: 50, y: 58 },
    { x: 14, y: 38 },
    { x: 38, y: 40 },
    { x: 62, y: 40 },
    { x: 86, y: 38 },
    { x: 50, y: 12 },
  ],
  "3-5-2": [
    { x: 50, y: 88 },
    { x: 24, y: 71 },
    // The middle of a back three sits higher so it clears the keeper's marker.
    { x: 50, y: 66 },
    { x: 76, y: 71 },
    { x: 10, y: 46 },
    { x: 30, y: 50 },
    { x: 50, y: 48 },
    { x: 70, y: 50 },
    { x: 90, y: 46 },
    { x: 36, y: 16 },
    { x: 64, y: 16 },
  ],
  "3-4-3": [
    { x: 50, y: 88 },
    { x: 24, y: 71 },
    { x: 50, y: 66 },
    { x: 76, y: 71 },
    { x: 12, y: 46 },
    { x: 38, y: 50 },
    { x: 62, y: 50 },
    { x: 88, y: 46 },
    { x: 18, y: 18 },
    { x: 50, y: 12 },
    { x: 82, y: 18 },
  ],
  "5-3-2": [
    { x: 50, y: 88 },
    { x: 10, y: 64 },
    { x: 29, y: 71 },
    { x: 50, y: 66 },
    { x: 71, y: 71 },
    { x: 90, y: 64 },
    { x: 24, y: 46 },
    { x: 50, y: 48 },
    { x: 76, y: 46 },
    { x: 36, y: 16 },
    { x: 64, y: 16 },
  ],
} as const;

export type FormationName = keyof typeof FORMATIONS;

export const FORMATION_NAMES = Object.keys(FORMATIONS) as FormationName[];

export function isFormationName(value: string): value is FormationName {
  return value in FORMATIONS;
}

/**
 * Slot players into a preset without renaming anyone: the keeper stays in goal
 * and everyone else keeps their band of the pitch (defence, midfield, attack)
 * and their left-to-right order, so a full-back lands on a flank rather than
 * up front. Positions are untouched — this only moves markers about.
 */
export function applyFormation(
  players: PlayerSpot[],
  formation: FormationName
): PlayerSpot[] {
  const slots = FORMATIONS[formation];

  const keeper = players.filter((p) => p.position === "GK");
  const outfield = players.filter((p) => p.position !== "GK");
  const band = (p: PlayerSpot) => (p.y >= 60 ? 0 : p.y >= 30 ? 1 : 2);
  const ordered = [
    ...keeper,
    ...outfield.sort((a, b) => band(a) - band(b) || a.x - b.x),
  ];

  const spotById = new Map(
    ordered
      .slice(0, slots.length)
      .map((player, index) => [player.id, slots[index]!] as const)
  );

  // Keep the saved spot for anyone the preset has no room for.
  return players.map((player) => {
    const spot = spotById.get(player.id);
    return spot ? { ...player, x: spot.x, y: spot.y } : player;
  });
}
