"use client";

import { Box, Stack, Typography } from "@mui/material";
import type { PredictionPayload } from "@/types";
import { ovrColor } from "@/lib/fifa";
import { uefa } from "@/lib/uefa";
import { avatarColor } from "@/lib/format";

/** Flat OVR tile, coloured by rating — grey while it's still the 70 default. */
export function OvrChip({
  ovr,
  muted = false,
  small = false,
}: {
  ovr: number;
  muted?: boolean;
  small?: boolean;
}) {
  return (
    <Box
      sx={{
        px: small ? 0.7 : 0.9,
        py: small ? 0.2 : 0.35,
        borderRadius: 0.5,
        bgcolor: muted ? uefa.inkSoft : ovrColor(ovr),
        color: "#fff",
        fontSize: small ? 11 : 13,
        fontWeight: 800,
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {ovr} OVR
    </Box>
  );
}

export function StatLine({ stats }: { stats: PredictionPayload["stats"] }) {
  return (
    <Typography sx={{ fontSize: 12, color: uefa.inkSoft }}>
      {stats.goals}G · {stats.assists}A · {stats.tackles}T · {stats.saves}S
    </Typography>
  );
}

export function UserChip({
  username,
  isYou = false,
}: {
  username: string;
  isYou?: boolean;
}) {
  return (
    <Stack direction="row" spacing={0.6} sx={{ alignItems: "center", minWidth: 0 }}>
      <Box
        sx={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          bgcolor: avatarColor(username),
          color: "#fff",
          fontSize: 10,
          fontWeight: 800,
          flexShrink: 0,
        }}
      >
        {username.slice(0, 1).toUpperCase()}
      </Box>
      <Typography
        noWrap
        sx={{ fontSize: 13, fontWeight: 700, color: uefa.ink }}
      >
        @{username}
      </Typography>
      {isYou && (
        <Box
          sx={{
            px: 0.5,
            borderRadius: 0.5,
            bgcolor: uefa.navy,
            color: uefa.white,
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: "0.1em",
            flexShrink: 0,
          }}
        >
          YOU
        </Box>
      )}
    </Stack>
  );
}

/** Six-up FIFA attribute strip for a position's label set. */
export function AttrStrip({
  labels,
  attrs,
  muted = false,
}: {
  labels: { key: string; label: string }[];
  attrs: Record<string, number>;
  muted?: boolean;
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: `repeat(${labels.length}, 1fr)`,
        gap: 0.5,
      }}
    >
      {labels.map(({ key, label }) => (
        <Box
          key={key}
          sx={{
            textAlign: "center",
            py: 0.4,
            bgcolor: uefa.panel,
            border: `1px solid ${uefa.line}`,
            borderRadius: 0.5,
          }}
        >
          <Typography sx={{ fontSize: 9, fontWeight: 700, color: uefa.inkSoft }}>
            {label}
          </Typography>
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 800,
              color: muted ? uefa.inkSoft : uefa.ink,
            }}
          >
            {attrs[key] ?? 70}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
