"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useSession } from "next-auth/react";
import type { MatchData, MotmSnapshot, PredictionItem } from "@/types";
import { AppHeader } from "@/components/layout/AppHeader";
import { MotmLiveBoard } from "@/components/motm/MotmLiveBoard";
import { LivePill } from "@/components/uefa/UefaChrome";
import { lineupPlayers } from "@/lib/lineup";
import { avgNumber } from "@/lib/fifa";
import { oneRatingPerReviewer, summarizeRatings } from "@/lib/ratings";
import { useLiveJson } from "@/lib/use-live";
import { timeAgo } from "@/lib/format";
import { uefa } from "@/lib/uefa";
import {
  PlayerPredictionList,
  type PlayerPredictionRow,
} from "./PlayerPredictionList";
import {
  PersonPredictionList,
  type PersonPredictionRow,
} from "./PersonPredictionList";

type View = "player" | "person";

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <Box>
      <Typography
        sx={{
          fontFamily: uefa.fontDisplay,
          fontSize: { xs: "1.6rem", sm: "1.9rem" },
          lineHeight: 1,
          color: uefa.white,
        }}
      >
        {value}
      </Typography>
      <Typography
        sx={{
          mt: 0.3,
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "rgba(255,255,255,0.6)",
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}

export function PredictionsBoard({ match }: { match: MatchData }) {
  const { data: session } = useSession();
  const [view, setView] = useState<View>("player");

  const ratings = useLiveJson<PredictionItem[]>(
    `/api/predictions?matchId=${encodeURIComponent(match.id)}`,
    15000
  );
  const ballot = useLiveJson<MotmSnapshot>(
    `/api/motm?matchId=${encodeURIComponent(match.id)}`,
    12000
  );

  const players = useMemo(() => lineupPlayers(match), [match]);
  const playerById = useMemo(
    () => new Map(players.map((player) => [player.id, player])),
    [players]
  );

  // One rating per person per player, matching what the pitch badges average.
  const predictions = useMemo(() => {
    const rows = Array.isArray(ratings.data) ? ratings.data : [];
    return oneRatingPerReviewer(
      rows.filter((row) => row.fifaAttrs && Number.isFinite(row.ovr))
    );
  }, [ratings.data]);

  const { averages } = useMemo(
    () => summarizeRatings(match, predictions),
    [match, predictions]
  );

  const motmVotesByPlayer = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of ballot.data?.leaderboard ?? []) {
      counts.set(row.playerId, row.votes);
    }
    return counts;
  }, [ballot.data?.leaderboard]);

  const playerRows = useMemo<PlayerPredictionRow[]>(() => {
    const grouped = new Map<string, PredictionItem[]>();
    for (const item of predictions) {
      const list = grouped.get(item.playerId) ?? [];
      list.push(item);
      grouped.set(item.playerId, list);
    }
    return players
      .map((player) => ({
        player,
        summary: averages.get(player.id),
        items: [...(grouped.get(player.id) ?? [])].sort((a, b) => b.ovr - a.ovr),
        motmVotes: motmVotesByPlayer.get(player.id) ?? 0,
      }))
      .filter((row) => row.items.length > 0)
      .sort(
        (a, b) =>
          b.items.length - a.items.length ||
          (b.summary?.displayOvr ?? 0) - (a.summary?.displayOvr ?? 0)
      );
  }, [predictions, players, averages, motmVotesByPlayer]);

  const unrated = useMemo(() => {
    const rated = new Set(playerRows.map((row) => row.player.id));
    return players.filter((player) => !rated.has(player.id));
  }, [players, playerRows]);

  const personRows = useMemo<PersonPredictionRow[]>(() => {
    const grouped = new Map<string, PersonPredictionRow>();

    for (const item of predictions) {
      const row = grouped.get(item.userId) ?? {
        userId: item.userId,
        username: item.username,
        items: [] as PredictionItem[],
        avgOvr: null,
        lastActivity: item.createdAt,
        motmPick: null,
      };
      row.items.push(item);
      if (new Date(item.createdAt) > new Date(row.lastActivity)) {
        row.lastActivity = item.createdAt;
      }
      grouped.set(item.userId, row);
    }

    // People who only voted for a Player of the Match still belong on the list.
    for (const vote of ballot.data?.votes ?? []) {
      const row = grouped.get(vote.userId) ?? {
        userId: vote.userId,
        username: vote.username,
        items: [] as PredictionItem[],
        avgOvr: null,
        lastActivity: vote.createdAt,
        motmPick: null,
      };
      row.motmPick = playerById.get(vote.playerId) ?? null;
      grouped.set(vote.userId, row);
    }

    return [...grouped.values()]
      .map((row) => ({
        ...row,
        avgOvr: avgNumber(row.items.map((item) => item.ovr)),
        items: [...row.items].sort((a, b) => b.ovr - a.ovr),
      }))
      .sort(
        (a, b) =>
          b.items.length - a.items.length ||
          new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime()
      );
  }, [predictions, ballot.data?.votes, playerById]);

  const loading = ratings.loading || ballot.loading;
  const hasAnything = personRows.length > 0;

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AppHeader />

      <Box sx={{ bgcolor: uefa.navy }}>
        <Box
          sx={{
            maxWidth: 1200,
            width: "100%",
            mx: "auto",
            px: { xs: 1.5, sm: 2, md: 2.5 },
            py: { xs: 2, md: 2.5 },
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", mb: 1.25 }}
          >
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.22em",
                color: uefa.gold,
              }}
            >
              MATCHDAY · EVERY PREDICTION
            </Typography>
            <LivePill />
          </Stack>

          <Typography
            sx={{
              fontFamily: uefa.fontDisplay,
              fontSize: { xs: "2.1rem", sm: "2.8rem" },
              letterSpacing: "0.04em",
              lineHeight: 1,
              color: uefa.white,
            }}
          >
            PREDICTIONS CENTRE
          </Typography>
          <Typography
            sx={{ mt: 0.6, fontSize: 13, color: "rgba(255,255,255,0.7)" }}
          >
            {match.title} · every rating submitted, plus the live Player of the
            Match ballot.
          </Typography>

          <Stack
            direction="row"
            spacing={{ xs: 2.5, sm: 4 }}
            sx={{ mt: 2, flexWrap: "wrap", rowGap: 1.5 }}
          >
            <Metric label="PREDICTIONS" value={predictions.length} />
            <Metric label="PREDICTORS" value={personRows.length} />
            <Metric
              label="PLAYERS RATED"
              value={`${playerRows.length}/${players.length}`}
            />
            <Metric label="MOTM VOTES" value={ballot.data?.total ?? 0} />
          </Stack>

          <Button
            component={Link}
            href="/match"
            size="small"
            sx={{
              mt: 1.5,
              px: 0,
              color: uefa.gold,
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            ← Back to the pitch
          </Button>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          flex: 1,
          px: { xs: 1.25, sm: 2, md: 2.5 },
          py: { xs: 1.5, md: 2 },
          maxWidth: 1200,
          width: "100%",
          mx: "auto",
        }}
      >
        <MotmLiveBoard
          match={match}
          snapshot={ballot.data}
          loading={ballot.loading}
          error={ballot.error}
          updatedAt={ballot.updatedAt}
          onVoted={ballot.refresh}
        />

        <Box
          sx={{
            mt: 1.5,
            bgcolor: uefa.panel,
            border: `1px solid ${uefa.line}`,
            borderRadius: 1,
            overflow: "hidden",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{
              alignItems: { sm: "center" },
              justifyContent: "space-between",
              px: { xs: 1.5, sm: 1.75 },
              py: 1.1,
              bgcolor: uefa.navy,
            }}
          >
            <Typography
              sx={{
                fontFamily: uefa.fontDisplay,
                fontSize: "1.2rem",
                letterSpacing: "0.1em",
                color: uefa.white,
                lineHeight: 1,
              }}
            >
              FULL PREDICTIONS
            </Typography>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={view}
              onChange={(_, next: View | null) => next && setView(next)}
              sx={{
                "& .MuiToggleButton-root": {
                  color: "rgba(255,255,255,0.75)",
                  borderColor: "rgba(255,255,255,0.25)",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  px: 1.25,
                  py: 0.45,
                  "&.Mui-selected": {
                    bgcolor: uefa.gold,
                    color: uefa.navy,
                    "&:hover": { bgcolor: uefa.gold },
                  },
                },
              }}
            >
              <ToggleButton value="player">By player</ToggleButton>
              <ToggleButton value="person">By person</ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          <Box sx={{ p: { xs: 1.25, sm: 1.5 } }}>
            {ratings.error && (
              <Alert severity="error" sx={{ mb: 1.5 }}>
                {ratings.error}
              </Alert>
            )}

            {loading && !hasAnything && (
              <Box sx={{ py: 6, display: "grid", placeItems: "center" }}>
                <CircularProgress size={26} />
              </Box>
            )}

            {!loading && !hasAnything && (
              <Stack spacing={1.25} sx={{ py: 5, alignItems: "center" }}>
                <Typography sx={{ fontSize: 14, color: uefa.inkSoft }}>
                  Nobody has submitted a prediction yet.
                </Typography>
                <Button component={Link} href="/match" variant="contained">
                  Rate the squad
                </Button>
              </Stack>
            )}

            {hasAnything &&
              (view === "player" ? (
                <PlayerPredictionList
                  rows={playerRows}
                  unrated={unrated}
                  currentUserId={session?.user?.id}
                />
              ) : (
                <PersonPredictionList
                  rows={personRows}
                  playerById={playerById}
                  squadSize={players.length}
                  currentUserId={session?.user?.id}
                />
              ))}
          </Box>
        </Box>

        <Typography sx={{ mt: 1.25, fontSize: 11, color: uefa.inkSoft }}>
          {ratings.updatedAt
            ? `Predictions updated ${timeAgo(ratings.updatedAt)} · this page refreshes itself`
            : "Loading predictions…"}
        </Typography>
      </Box>
    </Box>
  );
}
