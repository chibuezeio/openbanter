"use client";

import { Box } from "@mui/material";

type JerseyProps = {
  color: string;
  accent?: string;
  size?: number;
};

/** Upright flat jersey — stands vertically on the perspective pitch. */
export function JerseyIcon({ color, accent = "#111111", size = 40 }: JerseyProps) {
  return (
    <Box
      component="svg"
      viewBox="0 0 64 72"
      width={size}
      height={size * 1.12}
      sx={{ display: "block" }}
      aria-hidden
    >
      {/* Collar */}
      <path
        d="M24 8 L28 3 H36 L40 8"
        fill="none"
        stroke={accent}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Body */}
      <path
        d="M24 8 L16 16 L10 30 L18 34 L20 64 H44 L46 34 L54 30 L48 16 L40 8 L34 14 H30 Z"
        fill={color}
        stroke={accent}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Crest */}
      <circle cx="24" cy="30" r="3" fill={accent} />
      {/* Sleeve seam hint */}
      <path
        d="M20 22 H44"
        stroke={accent}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.25"
      />
    </Box>
  );
}
