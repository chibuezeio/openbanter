"use client";

import { Box, Stack, Typography } from "@mui/material";
import type { PlayerRatingSummary, PredictionItem } from "@/types";
import type { LineupPlayer } from "@/lib/lineup";
import { attrLabels, normalizeAttrs } from "@/lib/fifa";
import { uefa } from "@/lib/uefa";
import { timeAgo } from "@/lib/format";
import { GoldStar } from "@/components/uefa/UefaChrome";
import { AttrStrip, OvrChip, StatLine, UserChip } from "./PredictionBits";

export type PlayerPredictionRow = {
  player: LineupPlayer;
  summary: PlayerRatingSummary | undefined;
  items: PredictionItem[];
  motmVotes: number;
};

type Props = {
  rows: PlayerPredictionRow[];
  unrated: LineupPlayer[];
  currentUserId?: string;
};

export function PlayerPredictionList({ rows, unrated, currentUserId }: Props) {
  return (
    <>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" },
          gap: 1.25,
        }}
      >
        {rows.map(({ player, summary, items, motmVotes }) => {
          const labels = attrLabels(player.position);
          const attrs = normalizeAttrs(
            player.position,
            summary?.displayAttrs as unknown as Record<string, unknown>
          ) as unknown as Record<string, number>;
          return (
            <Box
              key={player.id}
              sx={{
                bgcolor: uefa.panel,
                border: `1px solid ${uefa.line}`,
                borderLeft: `3px solid ${player.jerseyColor}`,
                borderRadius: 1,
                p: { xs: 1.25, sm: 1.5 },
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "flex-start", mb: 1 }}
              >
                <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                  <Typography
                    sx={{
                      fontFamily: uefa.fontDisplay,
                      fontSize: "1.5rem",
                      letterSpacing: "0.04em",
                      lineHeight: 1,
                      color: uefa.ink,
                    }}
                  >
                    {player.name}
                  </Typography>
                  <Typography sx={{ mt: 0.3, fontSize: 12, color: uefa.inkSoft }}>
                    {player.position} · {player.teamName} · {items.length}{" "}
                    prediction{items.length === 1 ? "" : "s"}
                  </Typography>
                </Box>
                <Stack spacing={0.5} sx={{ alignItems: "flex-end" }}>
                  <OvrChip ovr={summary?.displayOvr ?? 70} />
                  {motmVotes > 0 && (
                    <Stack
                      direction="row"
                      spacing={0.4}
                      sx={{ alignItems: "center" }}
                    >
                      <GoldStar size={11} />
                      <Typography
                        sx={{ fontSize: 11, fontWeight: 700, color: uefa.inkSoft }}
                      >
                        {motmVotes} MOTM
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              </Stack>

              <AttrStrip labels={labels} attrs={attrs} />

              <Stack spacing={0.75} sx={{ mt: 1.25 }}>
                {items.map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      px: 1,
                      py: 0.85,
                      bgcolor:
                        item.userId === currentUserId
                          ? uefa.goldSoft
                          : uefa.panelMuted,
                      border: `1px solid ${item.userId === currentUserId ? uefa.gold : uefa.line}`,
                      borderRadius: 1,
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: "center", justifyContent: "space-between" }}
                    >
                      <UserChip
                        username={item.username}
                        isYou={item.userId === currentUserId}
                      />
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ alignItems: "center", flexShrink: 0 }}
                      >
                        <StatLine stats={item.stats} />
                        <OvrChip ovr={item.ovr} small />
                      </Stack>
                    </Stack>
                    {item.note && (
                      <Typography
                        sx={{
                          mt: 0.4,
                          fontSize: 13,
                          fontStyle: "italic",
                          color: uefa.ink,
                        }}
                      >
                        “{item.note}”
                      </Typography>
                    )}
                    <Typography sx={{ mt: 0.25, fontSize: 10, color: uefa.inkSoft }}>
                      {timeAgo(item.createdAt)}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
          );
        })}
      </Box>

      {unrated.length > 0 && (
        <Box
          sx={{
            mt: 1.25,
            p: { xs: 1.25, sm: 1.5 },
            bgcolor: uefa.panelMuted,
            border: `1px dashed ${uefa.lineStrong}`,
            borderRadius: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: uefa.inkSoft,
              mb: 0.6,
            }}
          >
            STILL WAITING ON A RATING ({unrated.length})
          </Typography>
          <Typography sx={{ fontSize: 13, color: uefa.ink }}>
            {unrated.map((player) => player.name).join(" · ")}
          </Typography>
        </Box>
      )}
    </>
  );
}
