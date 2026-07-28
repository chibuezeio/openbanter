"use client";

import { createTheme } from "@mui/material/styles";

/** Flat, high-contrast tokens — tweak freely. */
export const brand = {
  page: "#E9E8E4",
  surface: "#FFFFFF",
  surfaceMuted: "#F0EFEB",
  ink: "#12161A",
  inkSoft: "#4A5560",
  line: "#C8D0CB",
  pitchA: "#2E8B4A",
  pitchB: "#277A41",
  pitchLine: "rgba(255,255,255,0.92)",
  accent: "#1F7A3A",
  accentSoft: "#E8F5EC",
  blue: "#1A5FD4",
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
      main: brand.blue,
      contrastText: "#FFFFFF",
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
  shape: { borderRadius: 6 },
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
          background: "#B5C0B8",
          borderRadius: 8,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 6,
          paddingInline: 16,
          paddingBlock: 8,
        },
      },
    },
    MuiPaper: {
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
        },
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
