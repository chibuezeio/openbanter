"use client";

import { useMemo } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import Link from "next/link";
import type { MatchData, MotmSnapshot } from "@/types";
import { uefa } from "@/lib/uefa";
import { lineupPlayerMap } from "@/lib/lineup";
import { useLiveJson } from "@/lib/use-live";
import { GoldStar, LivePill, StarArc } from "@/components/uefa/UefaChrome";
import { MotmVoteControl } from "@/components/motm/MotmVoteControl";

type Props = {
  match: MatchData;
};

export function MotmPanel({ match }: Props) {
  const ballot = useLiveJson<MotmSnapshot>(
    `/api/motm?matchId=${encodeURIComponent(match.id)}`,
    12000
  );

  const playerById = useMemo(() => lineupPlayerMap(match), [match]);

  const leaderboard = ballot.data?.leaderboard ?? [];
  const mine = ballot.data?.mine ?? null;
  const total = ballot.data?.total ?? 0;
  const leader = leaderboard[0];
  const maxVotes = leader?.votes ?? 0;

  return (
    <Box
      data-tour="tour-motm"
      sx={{
        bgcolor: uefa.panel,
        border: `1px solid ${uefa.line}`,
        borderRadius: 1,
        overflow: "hidden",
      }}
    >
      {/* Navy lower-third bar */}
      <Stack
        direction="row"
        spacing={1.25}
        sx={{
          alignItems: "center",
          px: { xs: 1.5, sm: 1.75 },
          py: 1.1,
          bgcolor: uefa.navy,
        }}
      >
        <StarArc size={26} color={uefa.gold} />
        <Typography
          sx={{
            fontFamily: uefa.fontDisplay,
            fontSize: "1.2rem",
            letterSpacing: "0.1em",
            color: uefa.white,
            lineHeight: 1,
          }}
        >
          PLAYER OF THE MATCH
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <LivePill />
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: uefa.gold,
            whiteSpace: "nowrap",
          }}
        >
          {total} VOTE{total === 1 ? "" : "S"}
        </Typography>
      </Stack>

      <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={{ xs: 1.5, md: 2 }}
          sx={{ alignItems: { md: "flex-end" }, justifyContent: "space-between" }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: uefa.inkSoft,
                mb: 0.4,
              }}
            >
              {leader ? "LEADING" : "OPEN BALLOT"}
            </Typography>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              {leader && <GoldStar size={16} />}
              <Typography
                sx={{
                  fontFamily: uefa.fontDisplay,
                  fontSize: { xs: "1.7rem", sm: "2rem" },
                  letterSpacing: "0.05em",
                  lineHeight: 1,
                  color: uefa.ink,
                }}
              >
                {leader
                  ? (playerById.get(leader.playerId)?.name ?? leader.playerId)
                  : "No votes yet"}
              </Typography>
            </Stack>
            <Typography sx={{ mt: 0.5, color: uefa.inkSoft, fontSize: 13 }}>
              {total === 0
                ? "Be the first to vote."
                : mine
                  ? `Your pick: ${playerById.get(mine.playerId)?.name ?? "—"}`
                  : "One vote per person, changeable."}
            </Typography>
          </Box>

          <MotmVoteControl
            match={match}
            mine={mine}
            onVoted={ballot.refresh}
            callbackUrl="/match"
          />
        </Stack>

        {leaderboard.length > 0 && (
          <Box
            sx={{
              mt: 1.75,
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 1,
            }}
          >
            {leaderboard.slice(0, 6).map((row, i) => {
              const pct = maxVotes ? Math.round((row.votes / maxVotes) * 100) : 0;
              return (
                <Box
                  key={row.playerId}
                  sx={{
                    px: 1.25,
                    py: 1,
                    border: `1px solid ${i === 0 ? uefa.gold : uefa.line}`,
                    borderRadius: 1,
                    bgcolor: i === 0 ? uefa.goldSoft : uefa.panelMuted,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "baseline", justifyContent: "space-between" }}
                  >
                    <Typography
                      sx={{ fontWeight: 700, fontSize: 14, color: uefa.ink, minWidth: 0 }}
                      noWrap
                    >
                      {i + 1}. {playerById.get(row.playerId)?.name ?? row.playerId}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: uefa.fontDisplay,
                        fontSize: "1.25rem",
                        color: i === 0 ? uefa.gold : uefa.ink,
                        lineHeight: 1,
                      }}
                    >
                      {row.votes}
                    </Typography>
                  </Stack>
                  {/* Flat vote-share rule */}
                  <Box sx={{ mt: 0.75, height: 4, bgcolor: uefa.line, borderRadius: 2 }}>
                    <Box
                      sx={{
                        width: `${pct}%`,
                        height: "100%",
                        borderRadius: 2,
                        bgcolor: i === 0 ? uefa.gold : uefa.accent,
                      }}
                    />
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}

        <Button
          component={Link}
          href="/predictions"
          size="small"
          sx={{
            mt: 1.5,
            color: uefa.accent,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            fontSize: 11,
            px: 0,
          }}
        >
          Full ballot &amp; everyone&apos;s predictions →
        </Button>
      </Box>
    </Box>
  );
}
