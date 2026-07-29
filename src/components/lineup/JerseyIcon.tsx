"use client";

import { Box } from "@mui/material";

type JerseyProps = {
  color: string;
  accent?: string;
  size?: number;
};

/** Flat vector jersey — solid fills only, drawn like a broadcast teamsheet icon. */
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
      {/* Body */}
      <path
        d="M24 8 L16 16 L10 30 L18 34 L20 64 H44 L46 34 L54 30 L48 16 L40 8 L34 14 H30 Z"
        fill={color}
        stroke={accent}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Collar */}
      <path d="M24 8 L28 3 H36 L40 8 L34 14 H30 Z" fill={accent} />
      {/* Sleeve cuffs */}
      <path d="M10 30 L18 34 L16.5 38 L8.5 34 Z" fill={accent} />
      <path d="M54 30 L46 34 L47.5 38 L55.5 34 Z" fill={accent} />
    </Box>
  );
}
