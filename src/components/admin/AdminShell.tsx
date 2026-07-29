"use client";

import { Box, Button, Stack, Typography } from "@mui/material";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { uefa } from "@/lib/uefa";
import { StarArc } from "@/components/uefa/UefaChrome";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: uefa.page,
        color: uefa.ink,
      }}
    >
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          bgcolor: uefa.white,
          borderBottom: `1px solid ${uefa.line}`,
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: "center",
            minHeight: 62,
            px: { xs: 1.5, sm: 2.5 },
            maxWidth: 1180,
            mx: "auto",
            width: "100%",
          }}
        >
          <Box
            component={Link}
            href="/admin"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              textDecoration: "none",
              color: "inherit",
              flexGrow: 1,
              minWidth: 0,
            }}
          >
            <StarArc size={28} color={uefa.navy} />
            <Box>
              <Typography
                sx={{
                  fontFamily: uefa.fontDisplay,
                  fontSize: "1.35rem",
                  letterSpacing: "0.1em",
                  lineHeight: 1,
                  color: uefa.ink,
                }}
              >
                LINEUP BANTER
              </Typography>
              <Typography
                sx={{
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: uefa.inkSoft,
                  mt: 0.2,
                }}
              >
                ADMIN CONTROL
              </Typography>
            </Box>
          </Box>

          <Button
            component={Link}
            href="/"
            size="small"
            sx={{
              color: uefa.ink,
              border: `1px solid ${uefa.line}`,
              display: { xs: "none", sm: "inline-flex" },
            }}
          >
            Pitch
          </Button>

          {session?.user && (
            <Typography
              sx={{
                display: { xs: "none", md: "block" },
                fontSize: 13,
                color: uefa.inkSoft,
                fontWeight: 600,
              }}
            >
              @{session.user.username}
            </Typography>
          )}

          <Button
            size="small"
            onClick={() => signOut({ callbackUrl: "/" })}
            sx={{ color: uefa.inkSoft }}
          >
            Sign out
          </Button>
        </Stack>
      </Box>

      <Box component="main" sx={{ flex: 1 }}>
        {children}
      </Box>
    </Box>
  );
}
