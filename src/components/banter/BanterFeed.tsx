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
import { avatarColor, timeAgo } from "@/lib/format";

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
      router.push("/login?callbackUrl=/match");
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
        borderRadius: 1,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: 1.5,
          py: 1.1,
          bgcolor: brand.deep,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          sx={{
            fontFamily: brand.fontDisplay,
            fontSize: "1.25rem",
            letterSpacing: "0.08em",
            lineHeight: 1,
            color: "#FFFFFF",
          }}
        >
          BANTER
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              bgcolor: "#4ADE80",
              animation: "banter-live-blink 2s steps(1, end) infinite",
              "@keyframes banter-live-blink": {
                "0%, 60%": { opacity: 1 },
                "80%, 100%": { opacity: 0.35 },
              },
            }}
          />
          <Typography
            sx={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: brand.gold,
            }}
          >
            LIVE
          </Typography>
        </Box>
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
              display: "flex",
              gap: 1,
              px: 0.5,
              py: 1.1,
              borderBottom: `1px solid ${brand.line}`,
            }}
          >
            <Box
              sx={{
                flexShrink: 0,
                width: 26,
                height: 26,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                bgcolor: avatarColor(item.username),
                color: "#fff",
                fontSize: 11,
                fontWeight: 800,
                mt: "1px",
              }}
            >
              {item.username.slice(0, 1).toUpperCase()}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ justifyContent: "space-between", alignItems: "baseline" }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 700, color: brand.ink }}
                >
                  @{item.username}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: brand.inkSoft, flexShrink: 0 }}
                >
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
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
