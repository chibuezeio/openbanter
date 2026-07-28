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
import { useRouter } from "next/navigation";
import { brand } from "@/lib/theme";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      const login = await signIn("credentials", {
        login: email,
        password,
        redirect: false,
      });
      if (login?.error) {
        router.push("/login");
        return;
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: 2,
        py: 4,
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 440,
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
          Join the squad
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2.5 }}>
          Username + password is enough. Google optional later.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack component="form" spacing={1.5} onSubmit={onSubmit}>
          <TextField
            label="Display name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <TextField
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            helperText="Letters, numbers, underscore"
          />
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            helperText="At least 6 characters"
          />
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {loading ? "Creating…" : "Create account"}
          </Button>
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5 }}>
          Already in?{" "}
          <Box component={Link} href="/login" sx={{ color: "primary.main" }}>
            Log in
          </Box>
        </Typography>
      </Box>
    </Box>
  );
}
