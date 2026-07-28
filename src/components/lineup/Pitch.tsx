"use client";

import { Box } from "@mui/material";
import type { PlayerRatingSummary, TeamLineup } from "@/types";
import { PlayerMarker } from "./PlayerMarker";
import { TeamHeader } from "./TeamHeader";
import { brand } from "@/lib/theme";

type Props = {
  team: TeamLineup;
  predictedPlayerIds?: Set<string>;
  averages?: Map<string, PlayerRatingSummary>;
  teamStrength?: number | null;
  ratedCount?: number;
  onSelectPlayer: (playerId: string) => void;
  embedded?: boolean;
  /** Only the primary (left) pitch gets tour anchors, so steps don't clash. */
  tourAnchor?: boolean;
};

export function Pitch({
  team,
  averages,
  teamStrength,
  ratedCount = 0,
  onSelectPlayer,
  embedded = false,
  tourAnchor = false,
}: Props) {
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#E9E8E4",
        overflow: "hidden",
        border: embedded ? "none" : `1px solid ${brand.line}`,
      }}
    >
      <TeamHeader
        teamName={team.name}
        titleColor={team.titleColor}
        formation={team.formation}
        teamStrength={
          typeof teamStrength === "number" && Number.isFinite(teamStrength)
            ? teamStrength
            : null
        }
        ratedCount={ratedCount}
        tourTarget={tourAnchor}
      />

      <Box
        sx={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          bgcolor: "#E9E8E4",
          px: { xs: 0.5, sm: 1 },
          pt: 0.5,
          pb: 0.75,
        }}
      >
        {/* Grass as SVG trapezoid — players sit in unclipped overlay */}
        <Box
          component="svg"
          viewBox="0 0 100 140"
          preserveAspectRatio="none"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <defs>
            <pattern
              id={`grass-${team.key}`}
              patternUnits="userSpaceOnUse"
              width="8"
              height="140"
            >
              <rect width="4" height="140" fill={brand.pitchA} />
              <rect x="4" width="4" height="140" fill={brand.pitchB} />
            </pattern>
          </defs>
          <polygon
            points="13,2 87,2 100,140 0,140"
            fill={`url(#grass-${team.key})`}
          />
          <polygon
            points="13,2 87,2 100,140 0,140"
            fill="none"
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="0.7"
          />
          {/* Far goal */}
          <path
            d="M43 2 L43 -0.5 H57 L57 2"
            fill="none"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="0.65"
          />
          <line
            x1="8"
            y1="71"
            x2="92"
            y2="71"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="0.5"
          />
          <circle
            cx="50"
            cy="71"
            r="9.5"
            fill="none"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="0.5"
          />
          <circle cx="50" cy="71" r="0.7" fill="rgba(255,255,255,0.95)" />
          <rect
            x="30"
            y="2"
            width="40"
            height="13"
            fill="none"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="0.5"
          />
          <rect
            x="38"
            y="2"
            width="24"
            height="5.5"
            fill="none"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="0.5"
          />
          <rect
            x="24"
            y="122"
            width="52"
            height="16"
            fill="none"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="0.5"
          />
          <rect
            x="34"
            y="132"
            width="32"
            height="6"
            fill="none"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="0.5"
          />
        </Box>

        {/* Players overlay */}
        <Box sx={{ position: "absolute", inset: 0 }}>
          {team.players.map((player, index) => {
            const depth = player.y / 100;
            const summary = averages?.get(player.id);
            const avg =
              typeof summary?.avgOvr === "number" && Number.isFinite(summary.avgOvr)
                ? summary.avgOvr
                : 68;
            return (
              <PlayerMarker
                key={player.id}
                player={player}
                jerseyColor={team.jerseyColor}
                gkColor={team.gkColor}
                depth={depth}
                avgOvr={avg}
                ratingCount={summary?.count ?? 0}
                onClick={() => onSelectPlayer(player.id)}
                tourTarget={tourAnchor && index === 0}
              />
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
