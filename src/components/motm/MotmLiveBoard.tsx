"use client";

import { useMemo } from "react";
import { Alert, Box, Stack, Typography } from "@mui/material";
import { useSession } from "next-auth/react";
import type { MatchData, MotmSnapshot } from "@/types";
import { uefa } from "@/lib/uefa";
import { lineupPlayerMap } from "@/lib/lineup";
import { avatarColor, timeAgo } from "@/lib/format";
import { GoldStar, LivePill, StarArc } from "@/components/uefa/UefaChrome";
import { MotmVoteControl } from "@/components/motm/MotmVoteControl";

type Props = {
  match: MatchData;
  snapshot: MotmSnapshot | null;
  loading: boolean;
  error: string | null;
  updatedAt: number | null;
  onVoted: () => void | Promise<void>;
};

/** Every ballot on the board: standings, share of the vote, and who backed who. */
export function MotmLiveBoard({
  match,
  snapshot,
  loading,
  error,
  updatedAt,
  onVoted,
}: Props) {
  const { data: session } = useSession();
  const playerById = useMemo(() => lineupPlayerMap(match), [match]);

  const leaderboard = snapshot?.leaderboard ?? [];
  const total = snapshot?.total ?? 0;
  const mine = snapshot?.mine ?? null;

  const votersByPlayer = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const vote of snapshot?.votes ?? []) {
      const list = map.get(vote.playerId) ?? [];
      list.push(vote.username);
      map.set(vote.playerId, list);
    }
    return map;
  }, [snapshot?.votes]);

  const leader = leaderboard[0];
  const leaderPlayer = leader ? playerById.get(leader.playerId) : undefined;
  const maxVotes = leader?.votes ?? 0;
  const share = (votes: number) =>
    total ? Math.round((votes / total) * 100) : 0;

  return (
    <Box
      sx={{
        bgcolor: uefa.panel,
        border: `1px solid ${uefa.line}`,
        borderRadius: 1,
        overflow: "hidden",
      }}
    >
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
            fontSize: { xs: "1.05rem", sm: "1.2rem" },
            letterSpacing: "0.1em",
            color: uefa.white,
            lineHeight: 1,
          }}
        >
          PLAYER OF THE MATCH · LIVE BALLOT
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
        {error && (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {error}
          </Alert>
        )}

        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={{ xs: 1.5, md: 2 }}
          sx={{
            alignItems: { md: "flex-end" },
            justifyContent: "space-between",
          }}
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
              {leader ? "LEADING THE VOTE" : "OPEN BALLOT"}
            </Typography>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              {leader && <GoldStar size={18} />}
              <Typography
                sx={{
                  fontFamily: uefa.fontDisplay,
                  fontSize: { xs: "1.9rem", sm: "2.4rem" },
                  letterSpacing: "0.05em",
                  lineHeight: 1,
                  color: uefa.ink,
                }}
              >
                {leader
                  ? (leaderPlayer?.name ?? leader.playerId)
                  : loading
                    ? "Loading…"
                    : "No votes yet"}
              </Typography>
            </Stack>
            <Typography sx={{ mt: 0.6, color: uefa.inkSoft, fontSize: 13 }}>
              {leader
                ? `${leaderPlayer?.position ?? "—"} · ${leaderPlayer?.teamName ?? "—"} · ${leader.votes} vote${leader.votes === 1 ? "" : "s"} (${share(leader.votes)}% of the ballot)`
                : "Be the first to name your Player of the Match."}
            </Typography>
            <Typography sx={{ mt: 0.4, color: uefa.inkSoft, fontSize: 13 }}>
              {mine
                ? `Your pick: ${playerById.get(mine.playerId)?.name ?? "—"} — change it any time.`
                : "One vote per person, changeable until the whistle."}
            </Typography>
          </Box>

          <MotmVoteControl
            match={match}
            mine={mine}
            onVoted={onVoted}
            callbackUrl="/predictions"
          />
        </Stack>

        {leaderboard.length > 0 && (
          <Stack spacing={1} sx={{ mt: 2 }}>
            {leaderboard.map((row, index) => {
              const player = playerById.get(row.playerId);
              const voters = votersByPlayer.get(row.playerId) ?? [];
              const barPct = maxVotes
                ? Math.round((row.votes / maxVotes) * 100)
                : 0;
              const isMine = mine?.playerId === row.playerId;
              return (
                <Box
                  key={row.playerId}
                  sx={{
                    px: { xs: 1.25, sm: 1.5 },
                    py: 1.25,
                    border: `1px solid ${index === 0 ? uefa.gold : uefa.line}`,
                    borderLeft: `3px solid ${player?.jerseyColor ?? uefa.line}`,
                    borderRadius: 1,
                    bgcolor: index === 0 ? uefa.goldSoft : uefa.panelMuted,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.25}
                    sx={{ alignItems: "center" }}
                  >
                    <Typography
                      sx={{
                        fontFamily: uefa.fontDisplay,
                        fontSize: "1.15rem",
                        color: uefa.inkSoft,
                        width: 22,
                        flexShrink: 0,
                      }}
                    >
                      {index + 1}
                    </Typography>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ alignItems: "center" }}
                      >
                        <Typography
                          noWrap
                          sx={{ fontWeight: 700, fontSize: 15, color: uefa.ink }}
                        >
                          {player?.name ?? row.playerId}
                        </Typography>
                        {isMine && (
                          <Box
                            sx={{
                              px: 0.6,
                              borderRadius: 0.5,
                              bgcolor: uefa.navy,
                              color: uefa.white,
                              fontSize: 9,
                              fontWeight: 800,
                              letterSpacing: "0.1em",
                            }}
                          >
                            YOUR PICK
                          </Box>
                        )}
                      </Stack>
                      <Typography sx={{ fontSize: 12, color: uefa.inkSoft }}>
                        {player?.position ?? "—"} · {player?.teamName ?? "—"}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: "right", flexShrink: 0 }}>
                      <Typography
                        sx={{
                          fontFamily: uefa.fontDisplay,
                          fontSize: "1.35rem",
                          lineHeight: 1,
                          color: index === 0 ? uefa.gold : uefa.ink,
                        }}
                      >
                        {row.votes}
                      </Typography>
                      <Typography
                        sx={{ fontSize: 10, fontWeight: 700, color: uefa.inkSoft }}
                      >
                        {share(row.votes)}%
                      </Typography>
                    </Box>
                  </Stack>

                  <Box
                    sx={{
                      mt: 0.9,
                      height: 4,
                      bgcolor: uefa.line,
                      borderRadius: 2,
                    }}
                  >
                    <Box
                      sx={{
                        width: `${barPct}%`,
                        height: "100%",
                        borderRadius: 2,
                        bgcolor: index === 0 ? uefa.gold : uefa.accent,
                      }}
                    />
                  </Box>

                  {voters.length > 0 && (
                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{ mt: 0.9, flexWrap: "wrap", rowGap: 0.5 }}
                    >
                      {voters.map((username) => (
                        <Stack
                          key={`${row.playerId}-${username}`}
                          direction="row"
                          spacing={0.5}
                          sx={{
                            alignItems: "center",
                            px: 0.7,
                            py: 0.25,
                            borderRadius: 4,
                            bgcolor: uefa.panel,
                            border: `1px solid ${uefa.line}`,
                          }}
                        >
                          <Box
                            sx={{
                              width: 14,
                              height: 14,
                              borderRadius: "50%",
                              display: "grid",
                              placeItems: "center",
                              bgcolor: avatarColor(username),
                              color: "#fff",
                              fontSize: 8,
                              fontWeight: 800,
                            }}
                          >
                            {username.slice(0, 1).toUpperCase()}
                          </Box>
                          <Typography
                            sx={{
                              fontSize: 11,
                              fontWeight:
                                username === session?.user?.username ? 800 : 600,
                              color: uefa.ink,
                            }}
                          >
                            @{username}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Box>
              );
            })}
          </Stack>
        )}

        <Typography sx={{ mt: 1.5, fontSize: 11, color: uefa.inkSoft }}>
          {updatedAt
            ? `Ballot updated ${timeAgo(updatedAt)} · refreshes automatically`
            : "Waiting for the first reading…"}
        </Typography>
      </Box>
    </Box>
  );
}
