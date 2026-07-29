"use client";

import { Box } from "@mui/material";
import type { PlayerRatingSummary, TeamKey, TeamLineup, TeamStrength } from "@/types";
import { Pitch } from "./Pitch";
import { brand } from "@/lib/theme";

type Props = {
  teams: TeamLineup[];
  predictedPlayerIds?: Set<string>;
  averages?: Map<string, PlayerRatingSummary>;
  teamStrengths?: TeamStrength[];
  onSelectPlayer: (teamKey: TeamKey, playerId: string) => void;
};

export function DualPitchBoard({
  teams,
  predictedPlayerIds,
  averages,
  teamStrengths,
  onSelectPlayer,
}: Props) {
  const left = teams[0];
  const right = teams[1] ?? teams[0];

  if (!left) return null;

  const metaFor = (key: TeamKey) => {
    const row = teamStrengths?.find((t) => t.teamKey === key);
    return {
      strength: row?.avgOvr ?? null,
      ratedCount: row?.ratedCount ?? 0,
    };
  };

  const leftMeta = metaFor(left.key);
  const rightMeta = metaFor(right.key);

  return (
    <Box
      sx={{
        width: "100%",
        border: `1px solid ${brand.line}`,
        borderRadius: 1,
        bgcolor: brand.surface,
        overflow: "hidden",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
        minHeight: { xs: 600, sm: 540, md: 620 },
        height: { sm: "min(74vh, 680px)", md: "min(76vh, 720px)" },
      }}
    >
      <Box
        sx={{
          minHeight: { xs: 560, sm: 0 },
          borderRight: { sm: `1px solid ${brand.line}` },
          borderBottom: { xs: `1px solid ${brand.line}`, sm: "none" },
        }}
      >
        <Pitch
          team={left}
          embedded
          predictedPlayerIds={predictedPlayerIds}
          averages={averages}
          teamStrength={leftMeta.strength}
          ratedCount={leftMeta.ratedCount}
          onSelectPlayer={(id) => onSelectPlayer(left.key, id)}
          tourAnchor
        />
      </Box>
      <Box sx={{ minHeight: { xs: 560, sm: 0 } }}>
        <Pitch
          team={right}
          embedded
          predictedPlayerIds={predictedPlayerIds}
          averages={averages}
          teamStrength={rightMeta.strength}
          ratedCount={rightMeta.ratedCount}
          onSelectPlayer={(id) => onSelectPlayer(right.key, id)}
        />
      </Box>
    </Box>
  );
}
