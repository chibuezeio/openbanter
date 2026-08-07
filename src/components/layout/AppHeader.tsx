"use client";

import {
  AppBar,
  Avatar,
  Box,
  Button,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutlineOutlined";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { brand } from "@/lib/theme";
import { StarArc } from "@/components/uefa/UefaChrome";

type Props = {
  onStartTour?: () => void;
};

export function AppHeader({ onStartTour }: Props) {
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
      <Toolbar sx={{ gap: 1.5, minHeight: 62, px: { xs: 1.5, sm: 2.5 } }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Box
            component={Link}
            href="/"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              textDecoration: "none",
            }}
          >
            <StarArc size={28} color={brand.deep} />
            <Box>
              <Typography
                sx={{
                  fontFamily: brand.fontDisplay,
                  fontSize: "1.35rem",
                  letterSpacing: "0.1em",
                  color: brand.ink,
                  lineHeight: 1,
                }}
              >
                PH PITCH
              </Typography>
              <Typography
                sx={{
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: brand.inkSoft,
                  mt: 0.2,
                }}
              >
                MATCH CENTRE
              </Typography>
            </Box>
          </Box>
        </Box>

        <Button
          component={Link}
          href="/match"
          size="small"
          sx={{
            color: brand.deep,
            border: `1px solid ${brand.line}`,
            fontWeight: 700,
            whiteSpace: "nowrap",
            "&:hover": { bgcolor: brand.surfaceMuted },
          }}
        >
          Pitch
        </Button>

        <Button
          component={Link}
          href="/predictions"
          size="small"
          sx={{
            color: brand.deep,
            border: `1px solid ${brand.line}`,
            fontWeight: 700,
            whiteSpace: "nowrap",
            "&:hover": { bgcolor: brand.surfaceMuted },
          }}
        >
          Predictions
        </Button>

        {onStartTour && (
          <Tooltip title="Take the tour">
            <IconButton
              size="small"
              onClick={onStartTour}
              sx={{ color: brand.inkSoft }}
              aria-label="Take the tour"
            >
              <HelpOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        {status === "authenticated" ? (
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
            {session.user.isAdmin && (
              <Button
                component={Link}
                href="/admin"
                size="small"
                sx={{
                  color: brand.deep,
                  border: `1px solid ${brand.gold}`,
                  bgcolor: brand.goldSoft,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  "&:hover": { bgcolor: "#F6EAC5" },
                }}
              >
                Admin
              </Button>
            )}
            <Avatar
              src={session.user.image ?? undefined}
              sx={{
                width: 30,
                height: 30,
                bgcolor: brand.deep,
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
          <Stack direction="row" spacing={1} data-tour="tour-auth">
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
