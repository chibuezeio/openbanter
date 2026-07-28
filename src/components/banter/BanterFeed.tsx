"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Stack,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { BanterItem } from "@/types";
import { brand } from "@/lib/theme";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

type Props = { matchId: string };

export function BanterFeed({ matchId }: Props) {
  const { status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<BanterItem[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch(`/api/banter?matchId=${encodeURIComponent(matchId)}`);
      const data = await res.json();
      if (res.ok) setItems(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setLoading(true);
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchId]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status !== "authenticated") {
      router.push("/login?callbackUrl=/");
      return;
    }
    if (!body.trim()) return;
    setPosting(true);
    setError(null);
    try {
      const res = await fetch("/api/banter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId, body: body.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Post failed");
      setItems((prev) => [data as BanterItem, ...prev]);
      setBody("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Post failed");
    } finally {
      setPosting(false);
    }
  }

  return (
    <Box
      data-tour="tour-banter"
      sx={{
        height: { lg: "100%" },
        maxHeight: { lg: "min(76vh, 720px)" },
        display: "flex",
        flexDirection: "column",
        minHeight: { xs: 320, lg: 0 },
        bgcolor: brand.surface,
        border: `1px solid ${brand.line}`,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: 1.5,
          py: 1.25,
          borderBottom: `1px solid ${brand.line}`,
          bgcolor: brand.surfaceMuted,
        }}
      >
        <Typography
          sx={{
            fontFamily: brand.fontDisplay,
            fontSize: "1.25rem",
            letterSpacing: "0.06em",
            lineHeight: 1,
          }}
        >
          BANTER
        </Typography>
      </Box>

      <Box
        component="form"
        onSubmit={onSubmit}
        sx={{ px: 1.5, py: 1.25, borderBottom: `1px solid ${brand.line}` }}
      >
        <TextField
          fullWidth
          multiline
          minRows={2}
          maxRows={3}
          placeholder={
            status === "authenticated"
              ? "Drop a take…"
              : "Log in to join the banter"
          }
          value={body}
          onChange={(e) => setBody(e.target.value)}
          sx={{ mb: 1 }}
        />
        {error && (
          <Alert severity="error" sx={{ mb: 1 }}>
            {error}
          </Alert>
        )}
        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={posting || !body.trim()}
        >
          {status === "authenticated"
            ? posting
              ? "Posting…"
              : "Send"
            : "Log in to chat"}
        </Button>
      </Box>

      <Stack spacing={0} sx={{ flex: 1, overflow: "auto", px: 1.25, py: 0.5 }}>
        {loading && (
          <Box sx={{ py: 4, display: "grid", placeItems: "center" }}>
            <CircularProgress size={24} />
          </Box>
        )}
        {!loading && items.length === 0 && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ py: 3, px: 0.5, textAlign: "center" }}
          >
            No banter yet. Open the scoring.
          </Typography>
        )}
        {items.map((item) => (
          <Box
            key={item.id}
            sx={{
              px: 0.5,
              py: 1.1,
              borderBottom: `1px solid ${brand.line}`,
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              sx={{ justifyContent: "space-between" }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, color: brand.accent }}
              >
                @{item.username}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {timeAgo(item.createdAt)}
              </Typography>
            </Stack>
            <Typography
              variant="body2"
              sx={{ mt: 0.3, whiteSpace: "pre-wrap", color: brand.ink }}
            >
              {item.body}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
