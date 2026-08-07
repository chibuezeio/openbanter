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
import { AuthShell } from "@/components/auth/AuthShell";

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
    <AuthShell
      title="Welcome back"
      subtitle="Log in to rate players and talk mess."
      footer={
        <Typography variant="body2" sx={{ color: brand.inkSoft }}>
          New here?{" "}
          <Box
            component={Link}
            href="/register"
            sx={{ color: brand.accent, fontWeight: 600 }}
          >
            Create an account
          </Box>
        </Typography>
      }
    >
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
        <Box sx={{ textAlign: "right", mt: -0.5 }}>
          <Box
            component={Link}
            href="/forgot-password"
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: brand.accent,
              textDecoration: "none",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Forgot password?
          </Box>
        </Box>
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
    </AuthShell>
  );
}
