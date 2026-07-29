"use client";

import { Box, Typography } from "@mui/material";
import { brand } from "@/lib/theme";
import { coreStrengthLabel } from "@/lib/fifa";

type Props = {
  teamName: string;
  titleColor: string;
  formation: string;
  teamStrength?: number | null;
  ratedCount?: number;
  tourTarget?: boolean;
  /** The shape on screen is this viewer's own arrangement, not the saved one. */
  customShape?: boolean;
};

export function TeamHeader({
  teamName,
  titleColor,
  formation,
  teamStrength,
  ratedCount = 0,
  tourTarget = false,
  customShape = false,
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
        bgcolor: brand.surface,
        borderBottom: `1px solid ${brand.line}`,
        minHeight: 62,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
        <Box sx={{ width: 4, alignSelf: "stretch", bgcolor: titleColor }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontFamily: brand.fontDisplay,
              fontSize: { xs: "1.3rem", sm: "1.6rem", md: "1.75rem" },
              letterSpacing: "0.05em",
              color: brand.ink,
              lineHeight: 1,
            }}
            noWrap
          >
            {teamName}
          </Typography>
          <Typography
            sx={{
              mt: 0.3,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: customShape ? brand.accent : brand.inkSoft,
              textTransform: "uppercase",
            }}
          >
            {formation} · {customShape ? "your view" : `${ratedCount}/11 rated`}
          </Typography>
        </Box>
      </Box>

      <Box
        {...(tourTarget ? { "data-tour": "tour-team-strength" } : {})}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          flexShrink: 0,
        }}
      >
        <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
          <Typography
            sx={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: brand.inkSoft,
            }}
          >
            CORE STRENGTH
          </Typography>
          <Typography
            sx={{ fontSize: 13, fontWeight: 700, color: brand.ink, lineHeight: 1.2 }}
          >
            {core}
          </Typography>
        </Box>
        <Box
          sx={{
            px: 1.1,
            py: 0.5,
            minWidth: 56,
            textAlign: "center",
            bgcolor: brand.deep,
            borderRadius: 0.5,
          }}
        >
          <Typography
            sx={{
              fontSize: 8,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: brand.gold,
            }}
          >
            RATING
          </Typography>
          <Typography
            sx={{
              fontFamily: brand.fontDisplay,
              fontSize: 24,
              lineHeight: 1,
              color: "#FFFFFF",
            }}
          >
            {valid ? teamStrength : "—"}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
