"use client";

import { Box, Typography } from "@mui/material";
import type { BenchPlayer } from "@/types";
import { JerseyIcon } from "@/components/lineup/JerseyIcon";
import { brand } from "@/lib/theme";

type Props = {
  subs: BenchPlayer[];
  jerseyColor: string;
  /** Smaller treatment for the landing hero strip. */
  compact?: boolean;
};

/** Horizontal substitutes row — sits above the pitch like a LINEUP11 bench. */
export function SubsBench({ subs, jerseyColor, compact = false }: Props) {
  if (!subs.length) return null;

  const jerseySize = compact ? 22 : 28;

  return (
    <Box
      className="ph-subs"
      sx={{
        flexShrink: 0,
        px: { xs: 1, sm: 1.25 },
        pt: compact ? 0.6 : 0.75,
        pb: compact ? 0.5 : 0.65,
        bgcolor: brand.deep,
        borderBottom: `1px solid rgba(255,255,255,0.12)`,
      }}
    >
      <Typography
        sx={{
          fontSize: compact ? 8 : 9,
          fontWeight: 800,
          letterSpacing: "0.18em",
          color: "rgba(255,255,255,0.55)",
          textAlign: "center",
          mb: 0.55,
        }}
      >
        SUBS
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: { xs: 0.75, sm: 1.1 },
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
              gap: "2px",
              width: compact ? 52 : 60,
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
