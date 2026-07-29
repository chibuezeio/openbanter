"use client";

import { useCallback, useMemo, useState } from "react";
import type { TeamKey, TeamLineup } from "@/types";
import { applyFormation, type FormationName } from "@/lib/formations";

type Tweak = {
  formation?: FormationName;
  /** Spots the viewer dragged, keyed by player id. */
  moved: Record<string, { x: number; y: number }>;
};

export type LineupView = {
  /** The teams to draw: saved lineup with this viewer's rearrangements on top. */
  teams: TeamLineup[];
  isCustom: (key: TeamKey) => boolean;
  anyCustom: boolean;
  setFormation: (key: TeamKey, formation: FormationName) => void;
  movePlayer: (key: TeamKey, playerId: string, x: number, y: number) => void;
  reset: () => void;
};

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

/**
 * A scratch tactics board. Formation swaps and dragged players live in local
 * component state only — nothing is posted, so a rearranged pitch is visible
 * to this viewer alone and disappears when they leave the page.
 */
export function useLineupView(teams: TeamLineup[]): LineupView {
  const [tweaks, setTweaks] = useState<Partial<Record<TeamKey, Tweak>>>({});

  const viewTeams = useMemo(
    () =>
      teams.map((team) => {
        const tweak = tweaks[team.key];
        if (!tweak) return team;
        const based = tweak.formation
          ? applyFormation(team.players, tweak.formation)
          : team.players;
        return {
          ...team,
          formation: tweak.formation ?? team.formation,
          players: based.map((player) => {
            const moved = tweak.moved[player.id];
            return moved ? { ...player, x: moved.x, y: moved.y } : player;
          }),
        };
      }),
    [teams, tweaks]
  );

  // Picking a shape starts from a clean slate rather than keeping old drags.
  const setFormation = useCallback((key: TeamKey, formation: FormationName) => {
    setTweaks((prev) => ({ ...prev, [key]: { formation, moved: {} } }));
  }, []);

  const movePlayer = useCallback(
    (key: TeamKey, playerId: string, x: number, y: number) => {
      setTweaks((prev) => {
        const current = prev[key] ?? { moved: {} };
        return {
          ...prev,
          [key]: {
            ...current,
            moved: {
              ...current.moved,
              [playerId]: { x: clamp(x, 2, 98), y: clamp(y, 2, 96) },
            },
          },
        };
      });
    },
    []
  );

  const reset = useCallback(() => setTweaks({}), []);

  const isCustom = useCallback(
    (key: TeamKey) => Boolean(tweaks[key]),
    [tweaks]
  );

  return {
    teams: viewTeams,
    isCustom,
    anyCustom: Object.keys(tweaks).length > 0,
    setFormation,
    movePlayer,
    reset,
  };
}
