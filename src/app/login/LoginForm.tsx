"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { brand } from "@/lib/theme";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/";
  const googleEnabled = useMemo(
    () => Boolean(process.env.NEXT_PUBLIC_GOOGLE_AUTH),
    []
  );

  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      login,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Wrong login or password");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: 2,
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 420,
          p: { xs: 2.5, sm: 3.5 },
          borderRadius: 2,
          bgcolor: "background.paper",
          border: `1px solid ${brand.line}`,
        }}
      >
        <Typography
          component={Link}
          href="/"
          sx={{
            fontFamily: brand.fontDisplay,
            fontSize: "1.4rem",
            letterSpacing: "0.1em",
            color: brand.ink,
            textDecoration: "none",
          }}
        >
          LINEUP BANTER
        </Typography>
        <Typography variant="h2" sx={{ fontSize: "2.4rem", mt: 1.5, mb: 0.5 }}>
          Welcome back
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2.5 }}>
          Log in to rate players and talk mess.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack component="form" spacing={1.5} onSubmit={onSubmit}>
          <TextField
            label="Email or username"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            required
            autoComplete="username"
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </Stack>

        {googleEnabled && (
          <>
            <Divider sx={{ my: 2.5 }}>or</Divider>
            <Button
              fullWidth
              variant="outlined"
              color="inherit"
              onClick={() => signIn("google", { callbackUrl })}
            >
              Continue with Google
            </Button>
          </>
        )}

        <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5 }}>
          New here?{" "}
          <Box component={Link} href="/register" sx={{ color: "primary.main" }}>
            Create an account
          </Box>
        </Typography>
      </Box>
    </Box>
  );
}
