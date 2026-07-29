"use client";

import { useMemo, useState } from "react";
import { Alert, Button, MenuItem, Stack, TextField } from "@mui/material";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { MatchData, MotmVoteItem } from "@/types";
import { lineupPlayers } from "@/lib/lineup";
import { uefa } from "@/lib/uefa";

type Props = {
  match: MatchData;
  mine: MotmVoteItem | null;
  /** Pull a fresh tally once the vote lands. */
  onVoted: () => void | Promise<void>;
  /** Where logging in should return people to. */
  callbackUrl: string;
  fullWidth?: boolean;
};

/** Pick a player, cast one vote — shared by the pitch panel and the ballot page. */
export function MotmVoteControl({
  match,
  mine,
  onVoted,
  callbackUrl,
  fullWidth,
}: Props) {
  const { status } = useSession();
  const router = useRouter();
  const [pick, setPick] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const players = useMemo(() => lineupPlayers(match), [match]);

  // The tally refreshes on a timer, so the select follows the stored vote until
  // someone touches it — a poll can't then reset a half-made selection.
  const selected = pick ?? mine?.playerId ?? "";

  async function submit() {
    if (status !== "authenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }
    const player = players.find((p) => p.id === selected);
    if (!player) {
      setError("Pick a player");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/motm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId: match.id,
          playerId: player.id,
          teamKey: player.teamKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Vote failed");
      // Hand the select back to the server's copy of the vote.
      setPick(null);
      await onVoted();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Vote failed");
    } finally {
      setSaving(false);
    }
  }

  const label =
    status !== "authenticated"
      ? "Log in to vote"
      : saving
        ? "Saving…"
        : mine
          ? "Update vote"
          : "Submit vote";

  return (
    <Stack spacing={1} sx={{ width: fullWidth ? "100%" : undefined }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{ alignItems: { sm: "center" } }}
      >
        <TextField
          select
          label="Your pick"
          value={selected}
          onChange={(e) => setPick(e.target.value)}
          sx={{ minWidth: { sm: 240 }, flexGrow: fullWidth ? 1 : 0 }}
        >
          {players.map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.name} · {p.position} ({p.teamName})
            </MenuItem>
          ))}
        </TextField>
        <Button
          variant="contained"
          onClick={submit}
          disabled={saving || (status === "authenticated" && !selected)}
          sx={{
            whiteSpace: "nowrap",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            fontSize: 12,
            px: 2,
            py: 1.05,
            bgcolor: uefa.navy,
            "&:hover": { bgcolor: uefa.navyMid },
          }}
        >
          {label}
        </Button>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
    </Stack>
  );
}
