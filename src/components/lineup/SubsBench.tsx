"use client";

import { Box, Typography } from "@mui/material";
import type { BenchPlayer } from "@/types";
import { JerseyIcon } from "@/components/lineup/JerseyIcon";

type Props = {
  subs: BenchPlayer[];
  jerseyColor: string;
  /** Smaller treatment for the landing hero strip. */
  compact?: boolean;
};

/**
 * LINEUP11-style bench: jerseys float above the far goal at the top of the
 * pitch (not a separate strip under the team header).
 */
export function SubsBench({ subs, jerseyColor, compact = false }: Props) {
  if (!subs.length) return null;

  const jerseySize = compact ? 20 : 26;

  return (
    <Box
      className="ph-subs"
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: { xs: "15%", sm: "14%" },
        zIndex: 40,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        px: 1,
      }}
    >
      <Typography
        sx={{
          fontSize: compact ? 8 : 9,
          fontWeight: 800,
          letterSpacing: "0.2em",
          color: "rgba(255,255,255,0.92)",
          textShadow: "0 1px 2px rgba(0,0,0,0.55)",
          mb: 0.35,
        }}
      >
        SUBS
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: { xs: 0.6, sm: 0.9 },
        }}
      >
        {subs.map((sub) => (
          <Box
            key={sub.id}
            className="ph-sub"
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1px",
              width: compact ? 48 : 56,
              minWidth: 0,
            }}
          >
            <JerseyIcon color={jerseyColor} size={jerseySize} />
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: compact ? 8 : { xs: 9, sm: 10 },
                color: "#FFFFFF",
                lineHeight: 1.15,
                textAlign: "center",
                maxWidth: "100%",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                textShadow: "0 1px 2px rgba(0,0,0,0.65)",
              }}
            >
              {sub.name}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
