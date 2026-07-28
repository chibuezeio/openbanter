"use client";

import { Box, Typography } from "@mui/material";
import { brand } from "@/lib/theme";
import { coreStrengthLabel, ovrColor } from "@/lib/fifa";

type Props = {
  teamName: string;
  titleColor: string;
  formation: string;
  teamStrength?: number | null;
  ratedCount?: number;
  tourTarget?: boolean;
};

export function TeamHeader({
  teamName,
  titleColor,
  formation,
  teamStrength,
  ratedCount = 0,
  tourTarget = false,
}: Props) {
  const valid =
    typeof teamStrength === "number" && Number.isFinite(teamStrength);
  const core = coreStrengthLabel(valid ? teamStrength : null);

  return (
    <Box
      sx={{
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
        px: { xs: 1.25, sm: 1.75 },
        py: 1.1,
        bgcolor: "#F0EFEB",
        borderBottom: `1px solid ${brand.line}`,
        minHeight: 64,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: brand.fontDisplay,
            fontSize: { xs: "1.35rem", sm: "1.7rem", md: "1.9rem" },
            letterSpacing: "0.06em",
            color: titleColor,
            lineHeight: 1,
          }}
        >
          {teamName}
        </Typography>
        <Typography
          sx={{
            mt: 0.35,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: "0.14em",
            color: brand.inkSoft,
            textTransform: "uppercase",
          }}
        >
          {formation}
        </Typography>
      </Box>

      <Box
        {...(tourTarget ? { "data-tour": "tour-team-strength" } : {})}
        sx={{
          display: "flex",
          alignItems: "stretch",
          border: `1px solid ${brand.line}`,
          bgcolor: brand.surface,
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            px: 1.25,
            py: 0.65,
            minWidth: 58,
            textAlign: "center",
            bgcolor: valid ? ovrColor(teamStrength) : brand.inkSoft,
            color: "#fff",
          }}
        >
          <Typography
            sx={{
              fontSize: 8,
              fontWeight: 700,
              letterSpacing: "0.1em",
              opacity: 0.92,
            }}
          >
            RATING
          </Typography>
          <Typography sx={{ fontSize: 22, fontWeight: 800, lineHeight: 1, mt: 0.15 }}>
            {valid ? teamStrength : "—"}
          </Typography>
        </Box>
        <Box sx={{ px: 1.25, py: 0.65, minWidth: 88 }}>
          <Typography
            sx={{
              fontSize: 8,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: brand.inkSoft,
            }}
          >
            CORE STRENGTH
          </Typography>
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 800,
              lineHeight: 1.15,
              mt: 0.2,
              color: brand.ink,
            }}
          >
            {core}
          </Typography>
          <Typography sx={{ fontSize: 9, color: brand.inkSoft, mt: 0.15 }}>
            {ratedCount}/11 rated
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
