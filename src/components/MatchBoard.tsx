"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Box, CircularProgress, Typography } from "@mui/material";
import Link from "next/link";
import type {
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
import { TacticsBar } from "@/components/lineup/TacticsBar";
import { BanterFeed } from "@/components/banter/BanterFeed";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppTour, AppTourHandle } from "@/components/onboarding/AppTour";
import { MotmPanel } from "@/components/motm/MotmPanel";
import { brand } from "@/lib/theme";
import { summarizeRatings } from "@/lib/ratings";
import { useLineupView } from "@/lib/use-lineup-view";

type Selection = {
  teamKey: TeamKey;
  playerId: string;
};

function TeamBadge({
  name,
  formation,
  rating,
  color,
  align = "left",
}: {
  name: string;
  formation?: string;
  rating: number | null;
  color: string;
  align?: "left" | "right";
}) {
  return (
    <Box
      sx={{
        minWidth: 0,
        textAlign: align,
        display: "flex",
        flexDirection: "column",
        alignItems: align === "right" ? "flex-end" : "flex-start",
      }}
    >
      <Box sx={{ width: 34, height: 4, bgcolor: color, mb: 0.75 }} />
      <Typography
        sx={{
          fontFamily: brand.fontDisplay,
          fontSize: { xs: "1.4rem", sm: "2.1rem", md: "2.4rem" },
          letterSpacing: "0.05em",
          lineHeight: 1,
          color: "#FFFFFF",
        }}
      >
        {name}
      </Typography>
      <Typography
        sx={{
          mt: 0.5,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "rgba(255,255,255,0.6)",
        }}
      >
        {formation ?? "—"} · RATING {rating ?? "—"}
      </Typography>
    </Box>
  );
}

export function MatchBoard() {
  const [match, setMatch] = useState<MatchData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [predictions, setPredictions] = useState<PredictionItem[]>([]);
  const [moveMode, setMoveMode] = useState(false);
  const tourRef = useRef<AppTourHandle>(null);

  // Ratings always come off the saved lineup; the tactics board only changes
  // where the markers sit for whoever is looking at it.
  const savedTeams = useMemo(() => match?.teams ?? [], [match]);
  const view = useLineupView(savedTeams);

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

  const { averages, teamStrengths, reviewedPlayerIds } = useMemo(() => {
    if (!match) {
      return {
        averages: new Map<string, PlayerRatingSummary>(),
        teamStrengths: [] as TeamStrength[],
        reviewedPlayerIds: new Set<string>(),
      };
    }
    return summarizeRatings(match, predictions);
  }, [match, predictions]);

  const selectedTeam: TeamLineup | null = useMemo(() => {
    if (!match || !selection) return null;
    return match.teams.find((t) => t.key === selection.teamKey) ?? null;
  }, [match, selection]);

  const selectedPlayer: PlayerSpot | null = useMemo(() => {
    if (!selectedTeam || !selection) return null;
    return selectedTeam.players.find((p) => p.id === selection.playerId) ?? null;
  }, [selectedTeam, selection]);

  const strengthFor = (teamKey?: TeamKey) =>
    teamStrengths.find((t) => t.teamKey === teamKey)?.avgOvr ?? null;

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AppTour ref={tourRef} ready={Boolean(match)} />
      <AppHeader onStartTour={() => tourRef.current?.start()} />

      {/* UEFA-style fixture band */}
      <Box sx={{ bgcolor: brand.deep }}>
        <Box
          sx={{
            maxWidth: 1200,
            width: "100%",
            mx: "auto",
            px: { xs: 1.5, sm: 2, md: 2.5 },
            py: { xs: 2, md: 2.5 },
          }}
        >
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: brand.gold,
              mb: 1.25,
            }}
          >
            MATCHDAY · PREDICTIONS &amp; RATINGS
          </Typography>

          {match ? (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr auto 1fr",
                alignItems: "center",
                gap: { xs: 1, sm: 2 },
              }}
            >
              <TeamBadge
                name={view.teams[0]?.name ?? "TEAM A"}
                formation={view.teams[0]?.formation}
                rating={strengthFor(view.teams[0]?.key)}
                color={view.teams[0]?.jerseyColor ?? brand.gold}
              />
              <Typography
                sx={{
                  fontFamily: brand.fontDisplay,
                  fontSize: { xs: "1.1rem", sm: "1.4rem" },
                  letterSpacing: "0.1em",
                  color: "rgba(255,255,255,0.55)",
                }}
              >
                VS
              </Typography>
              <TeamBadge
                name={view.teams[1]?.name ?? "TEAM B"}
                formation={view.teams[1]?.formation}
                rating={strengthFor(view.teams[1]?.key)}
                color={view.teams[1]?.jerseyColor ?? brand.gold}
                align="right"
              />
            </Box>
          ) : (
            <Typography
              sx={{
                fontFamily: brand.fontDisplay,
                fontSize: { xs: "1.85rem", sm: "2.25rem" },
                color: "#FFFFFF",
                letterSpacing: "0.05em",
              }}
            >
              LOADING LINEUP…
            </Typography>
          )}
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
          <>
            <MotmPanel match={match} />
            <Box sx={{ mt: 1.5 }}>
              <TacticsBar
                teams={view.teams}
                moveMode={moveMode}
                onToggleMoveMode={() => setMoveMode((on) => !on)}
                onFormationChange={view.setFormation}
                onReset={() => {
                  view.reset();
                  setMoveMode(false);
                }}
                anyCustom={view.anyCustom}
              />
            </Box>
            <Box
              sx={{
                mt: 1.5,
                display: "grid",
                gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1fr) 300px" },
                gap: 1.5,
                alignItems: "stretch",
              }}
            >
              <DualPitchBoard
                teams={view.teams}
                predictedPlayerIds={reviewedPlayerIds}
                averages={averages}
                teamStrengths={teamStrengths}
                onSelectPlayer={(teamKey, playerId) =>
                  setSelection({ teamKey, playerId })
                }
                draggablePlayers={moveMode}
                onMovePlayer={view.movePlayer}
                isCustomShape={view.isCustom}
              />
              <BanterFeed matchId={match.id} />
            </Box>
            <Typography
              sx={{ mt: 1.25, color: brand.inkSoft, fontSize: 13 }}
            >
              {moveMode ? (
                "Dragging players only rearranges your own board — the saved lineup and everyone else's view stay put."
              ) : (
                <>
                  Tap any player to submit ratings and stat predictions. Badges
                  show the community average —{" "}
                  <Box
                    component={Link}
                    href="/predictions"
                    sx={{ color: brand.accent, fontWeight: 700 }}
                  >
                    see everyone&apos;s predictions
                  </Box>
                  .
                </>
              )}
            </Typography>
          </>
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
