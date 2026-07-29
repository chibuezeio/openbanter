"use client";

import { Box, Typography } from "@mui/material";
import { uefa } from "@/lib/uefa";

const STAR_CLIP =
  "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)";

/** Eight-star ring — Champions League cue, drawn flat in a single colour. */
export function StarArc({
  size = 36,
  color = uefa.navy,
}: {
  size?: number;
  color?: string;
}) {
  const stars = Array.from({ length: 8 });
  return (
    <Box
      aria-hidden
      sx={{ position: "relative", width: size, height: size, flexShrink: 0 }}
    >
      {stars.map((_, i) => {
        const angle = (i / stars.length) * Math.PI * 2 - Math.PI / 2;
        const r = size * 0.36;
        const x = size / 2 + Math.cos(angle) * r;
        const y = size / 2 + Math.sin(angle) * r;
        return (
          <Box
            key={i}
            sx={{
              position: "absolute",
              left: x,
              top: y,
              width: size * 0.13,
              height: size * 0.13,
              transform: "translate(-50%, -50%)",
              bgcolor: color,
              clipPath: STAR_CLIP,
            }}
          />
        );
      })}
    </Box>
  );
}

/** Single flat star — used for POTM markers. */
export function GoldStar({ size = 14, color = uefa.gold }: { size?: number; color?: string }) {
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        bgcolor: color,
        clipPath: STAR_CLIP,
        flexShrink: 0,
      }}
    />
  );
}

/** Blinking dot + LIVE tag for panels that refresh themselves. */
export function LivePill({
  label = "LIVE",
  color = uefa.gold,
}: {
  label?: string;
  color?: string;
}) {
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
      <Box
        sx={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          bgcolor: "#4ADE80",
          animation: "uefa-live-blink 2s steps(1, end) infinite",
          "@keyframes uefa-live-blink": {
            "0%, 60%": { opacity: 1 },
            "80%, 100%": { opacity: 0.35 },
          },
        }}
      />
      <Typography
        sx={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.12em",
          color,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}

export function UefaEyebrow({
  children,
  color = uefa.accent,
}: {
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <Typography
      sx={{
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.22em",
        textTransform: "uppercase",
        color,
        mb: 0.5,
      }}
    >
      {children}
    </Typography>
  );
}

/** Flat white card with a hairline border. */
export function UefaPanel({
  children,
  sx,
}: {
  children: React.ReactNode;
  sx?: object;
}) {
  return (
    <Box
      sx={{
        position: "relative",
        bgcolor: uefa.panel,
        border: `1px solid ${uefa.line}`,
        borderRadius: 1,
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

/** Navy section bar — the broadcast "lower third" used above tables. */
export function UefaBar({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
        px: 1.75,
        py: 1.1,
        bgcolor: uefa.navy,
        borderTopLeftRadius: 4,
        borderTopRightRadius: 4,
      }}
    >
      <Typography
        sx={{
          fontFamily: uefa.fontDisplay,
          fontSize: "1.2rem",
          letterSpacing: "0.1em",
          color: uefa.white,
          lineHeight: 1,
        }}
      >
        {title.toUpperCase()}
      </Typography>
      {right}
    </Box>
  );
}
