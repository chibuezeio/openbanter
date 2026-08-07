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
import { brand } from "@/lib/theme";
import { AuthShell } from "@/components/auth/AuthShell";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    setDevResetUrl(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMessage(
        data.message ||
          "If that email is on a Lineup Banter account, we sent a reset link."
      );
      if (typeof data.devResetUrl === "string") {
        setDevResetUrl(data.devResetUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Enter the email on your account and we'll send a reset link."
      footer={
        <Typography variant="body2" sx={{ color: brand.inkSoft }}>
          Remembered it?{" "}
          <Box
            component={Link}
            href="/login"
            sx={{ color: brand.accent, fontWeight: 600 }}
          >
            Back to log in
          </Box>
        </Typography>
      }
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}
      {devResetUrl && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Dev mode — SMTP isn&apos;t set, so here&apos;s your link:{" "}
          <Box
            component={Link}
            href={devResetUrl}
            sx={{ color: brand.accent, fontWeight: 700, wordBreak: "break-all" }}
          >
            Open reset page
          </Box>
        </Alert>
      )}

      <Stack component="form" spacing={1.5} onSubmit={onSubmit}>
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          disabled={Boolean(message) && !error}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loading || (Boolean(message) && !error)}
        >
          {loading ? "Sending…" : "Send reset link"}
        </Button>
      </Stack>
    </AuthShell>
  );
}
