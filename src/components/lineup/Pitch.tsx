"use client";

import { Box } from "@mui/material";
import type { PlayerRatingSummary, TeamLineup } from "@/types";
import { PlayerMarker } from "./PlayerMarker";
import { SubsBench } from "./SubsBench";
import { TeamHeader } from "./TeamHeader";
import { brand } from "@/lib/theme";
import { defaultOvr } from "@/lib/fifa";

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
  /** Viewer is rearranging their own board: drag markers instead of rating. */
  draggablePlayers?: boolean;
  onMovePlayer?: (playerId: string, x: number, y: number) => void;
  /** This viewer has changed the shape, so the header says so. */
  customShape?: boolean;
};

export function Pitch({
  team,
  averages,
  teamStrength,
  ratedCount = 0,
  onSelectPlayer,
  embedded = false,
  tourAnchor = false,
  draggablePlayers = false,
  onMovePlayer,
  customShape = false,
}: Props) {
  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: brand.surface,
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
        customShape={customShape}
      />

      <Box
        sx={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          bgcolor: brand.deep,
        }}
      >
        <SubsBench subs={team.subs ?? []} jerseyColor={team.jerseyColor} />

        <Box
          sx={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            top: (team.subs?.length ?? 0) > 0 ? { xs: "15%", sm: "14%" } : 0,
            bgcolor: brand.surface,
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
              width="10"
              height="140"
            >
              <rect width="5" height="140" fill={brand.pitchA} />
              <rect x="5" width="5" height="140" fill={brand.pitchB} />
            </pattern>
            <pattern
              id={`net-${team.key}`}
              patternUnits="userSpaceOnUse"
              width="2.4"
              height="2.4"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="2.4" stroke="rgba(255,255,255,0.55)" strokeWidth="0.18" />
              <line x1="0" y1="0" x2="2.4" y2="0" stroke="rgba(255,255,255,0.55)" strokeWidth="0.18" />
            </pattern>
          </defs>

          <polygon
            points="20,2 80,2 100,140 0,140"
            fill={`url(#grass-${team.key})`}
          />

          {/* Goal net */}
          <rect x="41.5" y="-5.5" width="17" height="7.5" fill={`url(#net-${team.key})`} />
          <path
            d="M41.5 2 L41.5 -5.5 H58.5 L58.5 2"
            fill="none"
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="0.6"
          />

          <polygon
            points="20,2 80,2 100,140 0,140"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.7"
          />
          <line
            x1="8"
            y1="71"
            x2="92"
            y2="71"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
          <circle
            cx="50"
            cy="71"
            r="9.5"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
          <circle cx="50" cy="71" r="0.7" fill={brand.pitchLine} />
          <rect
            x="30"
            y="2"
            width="40"
            height="13"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
          <rect
            x="38"
            y="2"
            width="24"
            height="5.5"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
          <rect
            x="24"
            y="122"
            width="52"
            height="16"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
          <rect
            x="34"
            y="132"
            width="32"
            height="6"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
        </Box>

        {/* Players overlay */}
        <Box sx={{ position: "absolute", inset: 0 }}>
          {team.players.map((player, index) => {
            const depth = player.y / 100;
            const summary = averages?.get(player.id);
            const shown =
              typeof summary?.displayOvr === "number" &&
              Number.isFinite(summary.displayOvr)
                ? summary.displayOvr
                : defaultOvr(player.position);
            return (
              <PlayerMarker
                key={player.id}
                player={player}
                jerseyColor={team.jerseyColor}
                gkColor={team.gkColor}
                depth={depth}
                ovr={shown}
                ratingCount={summary?.count ?? 0}
                onClick={() => onSelectPlayer(player.id)}
                tourTarget={tourAnchor && index === 0}
                draggable={draggablePlayers}
                onMove={
                  onMovePlayer
                    ? (x, y) => onMovePlayer(player.id, x, y)
                    : undefined
                }
              />
            );
          })}
        </Box>
        </Box>
      </Box>
    </Box>
  );
}
