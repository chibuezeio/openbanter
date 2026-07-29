"use client";

import { createTheme } from "@mui/material/styles";

/**
 * Bright UEFA-style broadcast tokens — navy type on white, gold accents,
 * flat surfaces separated by 1px rules instead of gradients or shadows.
 */
export const brand = {
  page: "#F1F4F9",
  surface: "#FFFFFF",
  surfaceMuted: "#F6F8FC",
  ink: "#0A1F44",
  inkSoft: "#5A6B85",
  line: "#DCE3EE",
  lineStrong: "#C2CEE0",
  /** UEFA navy used for scoreboard bands and headers. */
  deep: "#0A1F44",
  deepSoft: "#123262",
  pitchA: "#4FA96A",
  pitchB: "#48A163",
  pitchShadow: "rgba(10, 31, 68, 0.18)",
  pitchLine: "rgba(255,255,255,0.95)",
  accent: "#123FA5",
  accentSoft: "#EAF0FB",
  blue: "#1A5FD4",
  gold: "#C9A227",
  goldSoft: "#FBF3DC",
  danger: "#C63B2F",
  fontDisplay: 'var(--font-display), "Arial Narrow", Impact, sans-serif',
  fontBody: 'var(--font-body), "Helvetica Neue", Arial, sans-serif',
};

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "light",
    primary: {
      main: brand.accent,
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: brand.gold,
      contrastText: brand.deep,
    },
    background: {
      default: brand.page,
      paper: brand.surface,
    },
    text: {
      primary: brand.ink,
      secondary: brand.inkSoft,
    },
    divider: brand.line,
    error: { main: brand.danger },
  },
  typography: {
    fontFamily: brand.fontBody,
    h1: {
      fontFamily: brand.fontDisplay,
      letterSpacing: "0.04em",
      fontWeight: 400,
      lineHeight: 0.95,
      color: brand.ink,
    },
    h2: {
      fontFamily: brand.fontDisplay,
      letterSpacing: "0.04em",
      fontWeight: 400,
      color: brand.ink,
    },
    h3: {
      fontFamily: brand.fontDisplay,
      letterSpacing: "0.03em",
      fontWeight: 400,
      color: brand.ink,
    },
    h4: {
      fontFamily: brand.fontDisplay,
      letterSpacing: "0.03em",
      color: brand.ink,
    },
    button: {
      fontFamily: brand.fontBody,
      fontWeight: 600,
      textTransform: "none",
      letterSpacing: "0.01em",
    },
  },
  shape: { borderRadius: 4 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: brand.page,
          minHeight: "100vh",
          color: brand.ink,
        },
        "::-webkit-scrollbar": { width: 8 },
        "::-webkit-scrollbar-thumb": {
          background: brand.lineStrong,
          borderRadius: 8,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 4,
          paddingInline: 16,
          paddingBlock: 8,
          boxShadow: "none",
          "&:hover": { boxShadow: "none" },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          border: `1px solid ${brand.line}`,
          boxShadow: "none",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: brand.surface,
          border: `1px solid ${brand.line}`,
          boxShadow: "none",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          boxShadow: "none",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 4 },
      },
    },
    MuiTextField: {
      defaultProps: { size: "small", variant: "outlined" },
    },
    MuiSlider: {
      styleOverrides: {
        root: { color: brand.accent },
      },
    },
  },
});
