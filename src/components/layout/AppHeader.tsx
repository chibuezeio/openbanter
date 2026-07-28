"use client";

import {
  AppBar,
  Avatar,
  Box,
  Button,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { brand } from "@/lib/theme";

export function AppHeader() {
  const { data: session, status } = useSession();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: brand.surface,
        color: brand.ink,
        borderBottom: `1px solid ${brand.line}`,
      }}
    >
      <Toolbar sx={{ gap: 2, minHeight: 56, px: { xs: 1.5, sm: 2.5 } }}>
        <Box sx={{ flexGrow: 1 }}>
          <Typography
            component={Link}
            href="/"
            sx={{
              fontFamily: brand.fontDisplay,
              fontSize: "1.35rem",
              letterSpacing: "0.1em",
              color: brand.ink,
              textDecoration: "none",
              display: "inline-block",
            }}
          >
            LINEUP BANTER
          </Typography>
        </Box>

        {status === "authenticated" ? (
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
            <Avatar
              src={session.user.image ?? undefined}
              sx={{
                width: 30,
                height: 30,
                bgcolor: brand.accent,
                color: "#fff",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {(session.user.username || session.user.name || "?")
                .slice(0, 1)
                .toUpperCase()}
            </Avatar>
            <Typography
              variant="body2"
              sx={{ display: { xs: "none", sm: "block" }, fontWeight: 600 }}
            >
              @{session.user.username}
            </Typography>
            <Button
              size="small"
              color="inherit"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Sign out
            </Button>
          </Stack>
        ) : (
          <Stack direction="row" spacing={1}>
            <Button component={Link} href="/login" color="inherit" size="small">
              Log in
            </Button>
            <Button
              component={Link}
              href="/register"
              variant="contained"
              size="small"
            >
              Join
            </Button>
          </Stack>
        )}
      </Toolbar>
    </AppBar>
  );
}
