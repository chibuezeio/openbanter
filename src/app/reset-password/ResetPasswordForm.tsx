"use client";

import { FormEvent, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { brand } from "@/lib/theme";
import { AuthShell } from "@/components/auth/AuthShell";

export default function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) {
      setError("This reset link is missing its token. Request a new one.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reset failed");

      // Sign them in with the new password when we know the email.
      if (data.email) {
        const login = await signIn("credentials", {
          login: data.email,
          password,
          redirect: false,
        });
        if (!login?.error) {
          router.push("/");
          router.refresh();
          return;
        }
      }
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Pick something you'll remember — at least 6 characters."
      footer={
        <Typography variant="body2" sx={{ color: brand.inkSoft }}>
          Link expired?{" "}
          <Box
            component={Link}
            href="/forgot-password"
            sx={{ color: brand.accent, fontWeight: 600 }}
          >
            Request another
          </Box>
        </Typography>
      }
    >
      {!token && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          This page needs a valid reset link from your email.
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Stack component="form" spacing={1.5} onSubmit={onSubmit}>
        <TextField
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
          helperText="At least 6 characters"
        />
        <TextField
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          autoComplete="new-password"
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loading || !token}
        >
          {loading ? "Saving…" : "Update password"}
        </Button>
      </Stack>
    </AuthShell>
  );
}
