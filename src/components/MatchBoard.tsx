"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Box, CircularProgress, Typography } from "@mui/material";
import type {
  FifaAttrs,
  MatchData,
  PlayerRatingSummary,
  PlayerSpot,
  PredictionItem,
  TeamKey,
  TeamLineup,
  TeamStrength,
} from "@/types";
import { DualPitchBoard } from "@/components/lineup/DualPitchBoard";
import { PredictionDialog } from "@/components/lineup/PredictionDialog";
import { BanterFeed } from "@/components/banter/BanterFeed";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppTour, AppTourHandle } from "@/components/onboarding/AppTour";
import { brand } from "@/lib/theme";
import { avgNumber, blendedAttrs, blendedOvr } from "@/lib/fifa";

type Selection = {
  teamKey: TeamKey;
  playerId: string;
};

function buildSummaries(
  match: MatchData,
  predictions: PredictionItem[]
): {
  averages: Map<string, PlayerRatingSummary>;
  teamStrengths: TeamStrength[];
  predictedIds: Set<string>;
} {
  const byPlayer = new Map<string, PredictionItem[]>();
  for (const p of predictions) {
    const list = byPlayer.get(p.playerId) ?? [];
    list.push(p);
    byPlayer.set(p.playerId, list);
  }

  const averages = new Map<string, PlayerRatingSummary>();
  const playerMeta = new Map<string, { teamKey: TeamKey; position: PlayerSpot["position"] }>();
  for (const team of match.teams) {
    for (const pl of team.players) {
      playerMeta.set(pl.id, { teamKey: team.key, position: pl.position });
    }
  }

  // Every player gets a summary — even with zero submissions — so the
  // pitch always shows a rating (blended toward a neutral baseline).
  playerMeta.forEach((meta, playerId) => {
    const list = byPlayer.get(playerId) ?? [];
    const ovrs = list.map((x) => x.ovr).filter((n) => Number.isFinite(n));
    const attrsList = list
      .map((x) => x.fifaAttrs)
      .filter(Boolean) as FifaAttrs[];
    averages.set(playerId, {
      playerId,
      teamKey: meta.teamKey,
      count: list.length,
      avgOvr: blendedOvr(ovrs),
      avgAttrs: blendedAttrs(attrsList, meta.position),
    });
  });

  const teamStrengths: TeamStrength[] = match.teams.map((team) => {
    const blended = team.players
      .map((pl) => averages.get(pl.id)?.avgOvr)
      .filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    const ratedCount = team.players.filter(
      (pl) => (averages.get(pl.id)?.count ?? 0) > 0
    ).length;
    return {
      teamKey: team.key,
      avgOvr: avgNumber(blended),
      ratedCount,
    };
  });

  return {
    averages,
    teamStrengths,
    predictedIds: new Set(byPlayer.keys()),
  };
}

export function MatchBoard() {
  const [match, setMatch] = useState<MatchData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [predictions, setPredictions] = useState<PredictionItem[]>([]);
  const tourRef = useRef<AppTourHandle>(null);

  async function loadPredictions(matchId: string) {
    const res = await fetch(
      `/api/predictions?matchId=${encodeURIComponent(matchId)}`
    );
    const data = await res.json();
    if (res.ok && Array.isArray(data)) {
      setPredictions(
        data.filter(
          (p: PredictionItem) =>
            p.fifaAttrs &&
            typeof p.ovr === "number" &&
            Number.isFinite(p.ovr)
        )
      );
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/matches");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load match");
        setMatch(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load match");
      }
    })();
  }, []);

  useEffect(() => {
    if (!match) return;
    loadPredictions(match.id).catch(() => undefined);
  }, [match]);

  const { averages, teamStrengths, predictedIds } = useMemo(() => {
    if (!match) {
      return {
        averages: new Map<string, PlayerRatingSummary>(),
        teamStrengths: [] as TeamStrength[],
        predictedIds: new Set<string>(),
      };
    }
    return buildSummaries(match, predictions);
  }, [match, predictions]);

  const selectedTeam: TeamLineup | null = useMemo(() => {
    if (!match || !selection) return null;
    return match.teams.find((t) => t.key === selection.teamKey) ?? null;
  }, [match, selection]);

  const selectedPlayer: PlayerSpot | null = useMemo(() => {
    if (!selectedTeam || !selection) return null;
    return selectedTeam.players.find((p) => p.id === selection.playerId) ?? null;
  }, [selectedTeam, selection]);

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AppTour ref={tourRef} ready={Boolean(match)} />
      <AppHeader onStartTour={() => tourRef.current?.start()} />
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
        <Box sx={{ mb: 1.5 }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: "1.85rem", sm: "2.25rem" },
              color: brand.ink,
              mb: 0.35,
            }}
          >
            {match?.title ?? "Loading lineup…"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Standing lineup on a perspective pitch. Each jersey shows community OVR · header shows team rating & core strength.
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {error}
          </Alert>
        )}

        {!match && !error && (
          <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
            <CircularProgress size={28} />
          </Box>
        )}

        {match && (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1fr) 280px" },
              gap: 1.5,
              alignItems: "stretch",
            }}
          >
            <DualPitchBoard
              teams={match.teams}
              predictedPlayerIds={predictedIds}
              averages={averages}
              teamStrengths={teamStrengths}
              onSelectPlayer={(teamKey, playerId) =>
                setSelection({ teamKey, playerId })
              }
            />
            <BanterFeed matchId={match.id} />
          </Box>
        )}
      </Box>

      {match && selectedTeam && (
        <PredictionDialog
          open={Boolean(selectedPlayer)}
          onClose={() => setSelection(null)}
          matchId={match.id}
          teamKey={selectedTeam.key}
          player={selectedPlayer}
          jerseyColor={selectedTeam.jerseyColor}
          gkColor={selectedTeam.gkColor}
          onSaved={async () => {
            await loadPredictions(match.id);
          }}
        />
      )}
    </Box>
  );
}
