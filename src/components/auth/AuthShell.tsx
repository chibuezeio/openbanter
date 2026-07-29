"use client";

import { Box, Stack, Typography } from "@mui/material";
import Link from "next/link";
import { brand } from "@/lib/theme";
import { StarArc } from "@/components/uefa/UefaChrome";

type Props = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

/** Bright UEFA-style auth card: navy band, flat white body. */
export function AuthShell({ title, subtitle, children, footer }: Props) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: 2,
        py: 4,
        bgcolor: brand.page,
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 440,
          bgcolor: brand.surface,
          border: `1px solid ${brand.line}`,
          borderRadius: 1,
          overflow: "hidden",
        }}
      >
        <Box
          component={Link}
          href="/"
          sx={{
            display: "block",
            textDecoration: "none",
            bgcolor: brand.deep,
            px: { xs: 2, sm: 2.5 },
            py: 1.75,
          }}
        >
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
            <StarArc size={28} color={brand.gold} />
            <Box>
              <Typography
                sx={{
                  fontFamily: brand.fontDisplay,
                  fontSize: "1.3rem",
                  letterSpacing: "0.11em",
                  color: "#FFFFFF",
                  lineHeight: 1,
                }}
              >
                LINEUP BANTER
              </Typography>
              <Typography
                sx={{
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: brand.gold,
                  mt: 0.25,
                }}
              >
                MATCH CENTRE
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography
            sx={{
              fontFamily: brand.fontDisplay,
              fontSize: "2.1rem",
              letterSpacing: "0.04em",
              color: brand.ink,
              lineHeight: 1,
              mb: 0.75,
            }}
          >
            {title}
          </Typography>
          <Typography sx={{ color: brand.inkSoft, mb: 2.5, fontSize: 14 }}>
            {subtitle}
          </Typography>

          {children}

          {footer && <Box sx={{ mt: 2.5 }}>{footer}</Box>}
        </Box>
      </Box>
    </Box>
  );
}
