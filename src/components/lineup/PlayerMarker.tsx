"use client";

import { Box, Typography } from "@mui/material";
import type { PlayerSpot } from "@/types";
import { JerseyIcon } from "./JerseyIcon";
import { ovrColor } from "@/lib/fifa";

type Props = {
  player: PlayerSpot;
  jerseyColor: string;
  gkColor: string;
  /** Average of submitted reviews, or the default 70 when there are none. */
  ovr: number;
  /** How many people have reviewed this player. */
  ratingCount?: number;
  /** 0 = far (attack), 1 = near (GK) */
  depth: number;
  onClick: () => void;
  /** Marks this specific marker as the anchor for the onboarding tour. */
  tourTarget?: boolean;
};

/**
 * Map formation % coords onto a trapezoid pitch
 * (top narrower = far end, bottom wider = near end).
 */
export function mapToTrapezoid(xPct: number, yPct: number) {
  const t = yPct / 100; // 0 top → 1 bottom
  const topInset = 0.2;
  const leftEdge = topInset * (1 - t);
  const width = 1 - 2 * leftEdge;
  const left = (leftEdge + (xPct / 100) * width) * 100;
  // Keep a little vertical padding so labels aren't clipped
  const top = 6 + t * 86;
  return { left, top };
}

export function PlayerMarker({
  player,
  jerseyColor,
  gkColor,
  ovr,
  ratingCount = 0,
  depth,
  onClick,
  tourTarget = false,
}: Props) {
  const isGk = player.position === "GK";
  const reviewed = ratingCount > 0;
  const scale = 0.78 + depth * 0.32;
  const jerseySize = 32 + depth * 12;
  const { left, top } = mapToTrapezoid(player.x, player.y);

  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-label={
        reviewed
          ? `Rate ${player.name}, ${ovr} OVR averaged from ${ratingCount} review${ratingCount === 1 ? "" : "s"}`
          : `Rate ${player.name}, default ${ovr} OVR, no reviews yet`
      }
      className="player-marker"
      {...(tourTarget ? { "data-tour": "tour-player" } : {})}
      sx={{
        position: "absolute",
        left: `${left}%`,
        top: `${top}%`,
        transform: `translate(-50%, -90%) scale(${scale})`,
        border: "none",
        background: "transparent",
        cursor: "pointer",
        p: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "2px",
        zIndex: Math.round(5 + depth * 20),
        width: 76,
        "&:hover .jersey": { transform: "translateY(-3px)" },
        "&:focus-visible": {
          outline: "2px solid #FFFFFF",
          outlineOffset: 3,
          borderRadius: 1,
        },
      }}
    >
      <Box
        className="jersey"
        sx={{
          position: "relative",
          zIndex: 1,
          transition: "transform 120ms ease",
          lineHeight: 0,
        }}
      >
        <JerseyIcon color={isGk ? gkColor : jerseyColor} size={jerseySize} />
      </Box>

      <Box
        {...(tourTarget ? { "data-tour": "tour-rating" } : {})}
        sx={{
          position: "relative",
          zIndex: 1,
          minWidth: 30,
          height: 18,
          px: 0.6,
          borderRadius: 0.4,
          bgcolor: reviewed ? ovrColor(ovr) : "rgba(10,31,68,0.62)",
          color: "#fff",
          fontSize: 11,
          fontWeight: 800,
          display: "grid",
          placeItems: "center",
          lineHeight: 1,
          border: reviewed
            ? "1px solid #FFFFFF"
            : "1px dashed rgba(255,255,255,0.65)",
        }}
        title={
          reviewed
            ? `Average of ${ratingCount} review${ratingCount === 1 ? "" : "s"}`
            : `Default rating — no reviews yet`
        }
      >
        {ovr}
      </Box>

      {/* Nameplate — guarantees legibility regardless of grass/jersey color beneath */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          mt: "1px",
          px: 0.65,
          py: "1px",
          borderRadius: 0.5,
          bgcolor: "#0A1F44",
          maxWidth: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: { xs: 9.5, sm: 11 },
            color: "#FFFFFF",
            lineHeight: 1.15,
            maxWidth: "100%",
            textAlign: "center",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {player.name}
        </Typography>
        <Typography
          sx={{
            fontSize: 8.5,
            color: "rgba(255,255,255,0.68)",
            letterSpacing: "0.08em",
            fontWeight: 600,
            lineHeight: 1.2,
          }}
        >
          {player.position}
        </Typography>
      </Box>
    </Box>
  );
}
