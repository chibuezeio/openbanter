"use client";

import { Box, Typography } from "@mui/material";
import type { PlayerSpot } from "@/types";
import { JerseyIcon } from "./JerseyIcon";
import { ovrColor } from "@/lib/fifa";

type Props = {
  player: PlayerSpot;
  jerseyColor: string;
  gkColor: string;
  /** Community-blended OVR — always defined (starts at a neutral baseline). */
  avgOvr: number;
  /** How many real submissions back that number (0 = baseline only). */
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
  const topInset = 0.13;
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
  avgOvr,
  ratingCount = 0,
  depth,
  onClick,
  tourTarget = false,
}: Props) {
  const isGk = player.position === "GK";
  const hasRealRatings = ratingCount > 0;
  const scale = 0.78 + depth * 0.32;
  const jerseySize = 32 + depth * 12;
  const { left, top } = mapToTrapezoid(player.x, player.y);

  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-label={`Rate ${player.name}, currently ${avgOvr} OVR`}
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
      {/* Ground contact oval */}
      <Box
        sx={{
          position: "absolute",
          bottom: 2,
          width: 28,
          height: 8,
          borderRadius: "50%",
          bgcolor: "rgba(0,0,0,0.18)",
          zIndex: 0,
        }}
      />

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
          bgcolor: hasRealRatings ? ovrColor(avgOvr) : "rgba(26,31,36,0.72)",
          color: "#fff",
          fontSize: 11,
          fontWeight: 800,
          display: "grid",
          placeItems: "center",
          lineHeight: 1,
          border: hasRealRatings
            ? "1px solid rgba(255,255,255,0.35)"
            : "1px dashed rgba(255,255,255,0.55)",
        }}
        title={hasRealRatings ? `${ratingCount} rating${ratingCount === 1 ? "" : "s"}` : "Default rating — no votes yet"}
      >
        {avgOvr}
      </Box>

      <Typography
        sx={{
          position: "relative",
          zIndex: 1,
          fontWeight: 700,
          fontSize: { xs: 9.5, sm: 11 },
          color: "#FFFFFF",
          lineHeight: 1.05,
          maxWidth: "100%",
          textAlign: "center",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          textShadow: "0 1px 2px rgba(0,0,0,0.8)",
        }}
      >
        {player.name}
      </Typography>
      <Typography
        sx={{
          position: "relative",
          zIndex: 1,
          fontSize: 9,
          color: "rgba(255,255,255,0.92)",
          letterSpacing: "0.06em",
          fontWeight: 600,
          lineHeight: 1,
          textShadow: "0 1px 2px rgba(0,0,0,0.7)",
        }}
      >
        {player.position}
      </Typography>
    </Box>
  );
}
