"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Stack,
  TextField,
  Typography,
  createFilterOptions,
} from "@mui/material";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { MatchData, MotmVoteItem } from "@/types";
import { lineupPlayers, type LineupPlayer } from "@/lib/lineup";
import { uefa } from "@/lib/uefa";

// Let people search on name, shirt position or team, not just the label.
const filterPlayers = createFilterOptions<LineupPlayer>({
  stringify: (player) =>
    `${player.name} ${player.position} ${player.teamName}`,
});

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
        <Autocomplete
          options={players}
          value={players.find((p) => p.id === selected) ?? null}
          onChange={(_, option) => setPick(option?.id ?? "")}
          filterOptions={filterPlayers}
          groupBy={(option) => option.teamName}
          getOptionLabel={(option) => `${option.name} · ${option.position}`}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          autoHighlight
          openOnFocus
          clearOnEscape
          selectOnFocus
          handleHomeEndKeys
          noOptionsText="No matching players"
          sx={{ minWidth: { sm: 280 }, flexGrow: fullWidth ? 1 : 0 }}
          slotProps={{
            listbox: { sx: { maxHeight: 320 } },
          }}
          renderOption={({ key, ...props }, option) => (
            <Box component="li" key={key} {...props}>
              <Box
                sx={{
                  width: 3,
                  alignSelf: "stretch",
                  bgcolor: option.jerseyColor,
                  mr: 1,
                  borderRadius: 2,
                }}
              />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 600 }} noWrap>
                  {option.name}
                </Typography>
                <Typography sx={{ fontSize: 11, color: uefa.inkSoft }}>
                  {option.position} · {option.teamName}
                </Typography>
              </Box>
            </Box>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Your pick"
              placeholder="Type a name, position, or team…"
            />
          )}
        />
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
