"use client";

import { Box, Stack, Typography } from "@mui/material";
import type { PredictionItem } from "@/types";
import type { LineupPlayer } from "@/lib/lineup";
import { uefa } from "@/lib/uefa";
import { timeAgo } from "@/lib/format";
import { GoldStar } from "@/components/uefa/UefaChrome";
import { OvrChip, StatLine, UserChip } from "./PredictionBits";

export type PersonPredictionRow = {
  userId: string;
  username: string;
  items: PredictionItem[];
  avgOvr: number | null;
  lastActivity: string;
  motmPick: LineupPlayer | null;
};

type Props = {
  rows: PersonPredictionRow[];
  playerById: Map<string, LineupPlayer>;
  squadSize: number;
  currentUserId?: string;
};

export function PersonPredictionList({
  rows,
  playerById,
  squadSize,
  currentUserId,
}: Props) {
  return (
    <Stack spacing={1.25}>
      {rows.map((row) => {
        const isYou = row.userId === currentUserId;
        return (
          <Box
            key={row.userId}
            sx={{
              bgcolor: uefa.panel,
              border: `1px solid ${isYou ? uefa.gold : uefa.line}`,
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
                px: { xs: 1.25, sm: 1.5 },
                py: 1,
                bgcolor: isYou ? uefa.goldSoft : uefa.panelMuted,
                borderBottom: `1px solid ${uefa.line}`,
              }}
            >
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ alignItems: "center", minWidth: 0 }}
              >
                <UserChip username={row.username} isYou={isYou} />
                <Typography sx={{ fontSize: 12, color: uefa.inkSoft }}>
                  {row.items.length} of {squadSize} rated · {timeAgo(row.lastActivity)}
                </Typography>
              </Stack>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", flexShrink: 0 }}
              >
                {row.motmPick && (
                  <Stack
                    direction="row"
                    spacing={0.4}
                    sx={{
                      alignItems: "center",
                      px: 0.7,
                      py: 0.3,
                      borderRadius: 4,
                      bgcolor: uefa.panel,
                      border: `1px solid ${uefa.gold}`,
                    }}
                  >
                    <GoldStar size={11} />
                    <Typography
                      sx={{ fontSize: 11, fontWeight: 700, color: uefa.ink }}
                    >
                      MOTM: {row.motmPick.name}
                    </Typography>
                  </Stack>
                )}
                {row.avgOvr != null && (
                  <Typography sx={{ fontSize: 11, color: uefa.inkSoft }}>
                    AVG GIVEN
                  </Typography>
                )}
                {row.avgOvr != null && <OvrChip ovr={row.avgOvr} small />}
              </Stack>
            </Stack>

            {row.items.length === 0 ? (
              <Typography
                sx={{
                  px: { xs: 1.25, sm: 1.5 },
                  py: 1.25,
                  fontSize: 13,
                  color: uefa.inkSoft,
                }}
              >
                Voted in the Player of the Match ballot — no player ratings yet.
              </Typography>
            ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(3, minmax(0, 1fr))",
                },
                gap: 0.75,
                p: { xs: 1.25, sm: 1.5 },
              }}
            >
              {row.items.map((item) => {
                const player = playerById.get(item.playerId);
                return (
                  <Box
                    key={item.id}
                    sx={{
                      px: 1,
                      py: 0.85,
                      bgcolor: uefa.panelMuted,
                      border: `1px solid ${uefa.line}`,
                      borderLeft: `3px solid ${player?.jerseyColor ?? uefa.line}`,
                      borderRadius: 1,
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: "center", justifyContent: "space-between" }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          noWrap
                          sx={{ fontSize: 13, fontWeight: 700, color: uefa.ink }}
                        >
                          {player?.name ?? item.playerId}
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: uefa.inkSoft }}>
                          {player?.position ?? "—"} · {player?.teamName ?? "—"}
                        </Typography>
                      </Box>
                      <OvrChip ovr={item.ovr} small />
                    </Stack>
                    <Box sx={{ mt: 0.4 }}>
                      <StatLine stats={item.stats} />
                    </Box>
                    {item.note && (
                      <Typography
                        sx={{
                          mt: 0.3,
                          fontSize: 12,
                          fontStyle: "italic",
                          color: uefa.ink,
                        }}
                      >
                        “{item.note}”
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Box>
            )}
          </Box>
        );
      })}
    </Stack>
  );
}
