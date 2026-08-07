"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { uefa } from "@/lib/uefa";
import { ovrColor } from "@/lib/fifa";
import { GoldStar, UefaBar, UefaPanel } from "@/components/uefa/UefaChrome";

type Overview = {
  match: {
    id: string;
    title: string;
    teams: {
      key: string;
      name: string;
      formation: string;
      playerCount: number;
      ratedCount: number;
      avgOvr: number | null;
      motmVotes: number;
    }[];
  };
  stats: {
    users: number;
    predictions: number;
    banter: number;
    motmVotes: number;
    uniquePredictors: number;
    uniqueMotmVoters: number;
  };
  motm: {
    leaderboard: {
      playerId: string;
      name: string;
      teamKey: string;
      teamName: string;
      position: string;
      votes: number;
    }[];
    votes: {
      id: string;
      playerId: string;
      playerName: string;
      teamKey: string;
      teamName: string;
      userId: string;
      username: string;
      createdAt: string;
    }[];
  };
  predictions: {
    id: string;
    playerId: string;
    playerName: string;
    position: string;
    teamKey: string;
    teamName: string;
    userId: string;
    username: string;
    ovr: number;
    stats: { goals: number; assists: number; tackles: number; saves: number };
    note?: string;
    createdAt: string;
  }[];
  playerRatings: {
    playerId: string;
    name: string;
    teamKey: string;
    teamName: string;
    position: string;
    count: number;
    avgOvr: number | null;
  }[];
  users: {
    id: string;
    name: string;
    username: string;
    email: string;
    createdAt: string | null;
  }[];
  banter: {
    id: string;
    username: string;
    body: string;
    createdAt: string;
  }[];
};

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <UefaPanel sx={{ p: 1.75, minHeight: 100 }}>
      <Typography
        sx={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.18em",
          color: uefa.inkSoft,
          mb: 0.75,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: uefa.fontDisplay,
          fontSize: "2.2rem",
          lineHeight: 1,
          color: uefa.ink,
          letterSpacing: "0.03em",
        }}
      >
        {value}
      </Typography>
      {hint && (
        <Typography sx={{ mt: 0.5, fontSize: 12, color: uefa.inkSoft }}>
          {hint}
        </Typography>
      )}
    </UefaPanel>
  );
}

const thSx = {
  textAlign: "left" as const,
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: "0.14em",
  textTransform: "uppercase" as const,
  color: uefa.inkSoft,
  px: 1.5,
  py: 1.1,
  borderBottom: `1px solid ${uefa.line}`,
  bgcolor: uefa.panelMuted,
  whiteSpace: "nowrap" as const,
};

const tdSx = {
  px: 1.5,
  py: 1.1,
  borderBottom: `1px solid ${uefa.line}`,
  fontSize: 13,
  color: uefa.ink,
  verticalAlign: "top" as const,
};

function DataTable({
  title,
  headers,
  children,
}: {
  title: string;
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        border: `1px solid ${uefa.line}`,
        borderRadius: 1,
        overflow: "hidden",
        bgcolor: uefa.white,
      }}
    >
      <UefaBar title={title} />
      <Box sx={{ overflowX: "auto" }}>
        <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
          <Box component="thead">
            <Box component="tr">
              {headers.map((h) => (
                <Box component="th" key={h} sx={thSx}>
                  {h}
                </Box>
              ))}
            </Box>
          </Box>
          <Box component="tbody">{children}</Box>
        </Box>
      </Box>
    </Box>
  );
}

function EmptyRow({ span, label }: { span: number; label: string }) {
  return (
    <Box component="tr">
      <Box component="td" sx={{ ...tdSx, color: uefa.inkSoft }} colSpan={span}>
        {label}
      </Box>
    </Box>
  );
}

export function AdminDashboard() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/overview");
        const json = await res.json();
        if (res.status === 401) {
          window.location.href = `/login?callbackUrl=${encodeURIComponent("/admin")}`;
          return;
        }
        if (!res.ok) throw new Error(json.error || "Failed to load");
        setData(json);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load");
      }
    })();
  }, []);

  if (error) {
    return (
      <Box sx={{ p: 2.5, maxWidth: 1180, mx: "auto" }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!data) {
    return (
      <Box sx={{ py: 12, display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  const motmLeader = data.motm.leaderboard[0];

  return (
    <Box>
      {/* Navy title band */}
      <Box sx={{ bgcolor: uefa.navy }}>
        <Box
          sx={{
            maxWidth: 1180,
            mx: "auto",
            px: { xs: 1.75, sm: 2.5 },
            py: { xs: 2, sm: 2.5 },
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ justifyContent: "space-between", alignItems: { sm: "flex-end" } }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.22em",
                  color: uefa.gold,
                  mb: 0.75,
                }}
              >
                SUPER ADMIN
              </Typography>
              <Typography
                sx={{
                  fontFamily: uefa.fontDisplay,
                  fontSize: { xs: "2.1rem", sm: "2.8rem" },
                  letterSpacing: "0.05em",
                  lineHeight: 1,
                  color: uefa.white,
                }}
              >
                MATCH OVERVIEW
              </Typography>
              <Typography sx={{ mt: 0.6, color: "rgba(255,255,255,0.7)", fontSize: 14 }}>
                {data.match.title}
              </Typography>
            </Box>
            <Typography
              component={Link}
              href="/match"
              sx={{
                color: uefa.gold,
                fontWeight: 700,
                fontSize: 13,
                textDecoration: "none",
                letterSpacing: "0.06em",
              }}
            >
              ← PITCH VIEW
            </Typography>
          </Stack>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1180, mx: "auto", px: { xs: 1.75, sm: 2.5 }, py: 2.5 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
            gap: 1.25,
            mb: 2,
          }}
        >
          <StatCard label="REGISTERED" value={data.stats.users} />
          <StatCard
            label="PREDICTIONS"
            value={data.stats.predictions}
            hint={`${data.stats.uniquePredictors} people`}
          />
          <StatCard
            label="POTM VOTES"
            value={data.stats.motmVotes}
            hint={`${data.stats.uniqueMotmVoters} voters`}
          />
          <StatCard label="BANTER" value={data.stats.banter} />
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 1.25,
            mb: 2.5,
          }}
        >
          {data.match.teams.map((team, idx) => (
            <UefaPanel key={team.key} sx={{ p: 0, overflow: "hidden" }}>
              <UefaBar
                title={idx === 0 ? "Home" : "Away"}
                right={
                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.12em",
                      color: uefa.gold,
                    }}
                  >
                    {team.formation}
                  </Typography>
                }
              />
              <Box sx={{ p: 1.75 }}>
                <Typography
                  sx={{
                    fontFamily: uefa.fontDisplay,
                    fontSize: "1.7rem",
                    letterSpacing: "0.05em",
                    color: uefa.ink,
                    mb: 0.3,
                  }}
                >
                  {team.name}
                </Typography>
                <Typography sx={{ color: uefa.inkSoft, fontSize: 13, mb: 1.5 }}>
                  {team.ratedCount}/{team.playerCount} players rated
                </Typography>
                <Stack direction="row" spacing={1.25}>
                  <Box
                    sx={{
                      flex: 1,
                      px: 1.25,
                      py: 1,
                      border: `1px solid ${uefa.line}`,
                      borderRadius: 1,
                      bgcolor: uefa.panelMuted,
                    }}
                  >
                    <Typography
                      sx={{ fontSize: 10, letterSpacing: "0.14em", color: uefa.inkSoft, fontWeight: 700 }}
                    >
                      TEAM OVR
                    </Typography>
                    <Typography
                      sx={{ fontFamily: uefa.fontDisplay, fontSize: "1.8rem", color: uefa.ink, lineHeight: 1.1 }}
                    >
                      {team.avgOvr ?? "—"}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      flex: 1,
                      px: 1.25,
                      py: 1,
                      border: `1px solid ${uefa.line}`,
                      borderRadius: 1,
                      bgcolor: uefa.panelMuted,
                    }}
                  >
                    <Typography
                      sx={{ fontSize: 10, letterSpacing: "0.14em", color: uefa.inkSoft, fontWeight: 700 }}
                    >
                      POTM VOTES
                    </Typography>
                    <Typography
                      sx={{ fontFamily: uefa.fontDisplay, fontSize: "1.8rem", color: uefa.ink, lineHeight: 1.1 }}
                    >
                      {team.motmVotes}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </UefaPanel>
          ))}
        </Box>

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            mb: 2,
            minHeight: 46,
            borderBottom: `1px solid ${uefa.line}`,
            "& .MuiTab-root": {
              color: uefa.inkSoft,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: 12,
              minHeight: 46,
            },
            "& .Mui-selected": { color: `${uefa.navy} !important` },
            "& .MuiTabs-indicator": { height: 3, bgcolor: uefa.gold },
          }}
        >
          <Tab label="Player of the Match" />
          <Tab label={`Predictions · ${data.predictions.length}`} />
          <Tab label="Ratings" />
          <Tab label={`Fans · ${data.users.length}`} />
          <Tab label="Banter" />
        </Tabs>

        {tab === 0 && (
          <Stack spacing={2}>
            {motmLeader ? (
              <UefaPanel sx={{ p: 0, overflow: "hidden" }}>
                <UefaBar title="Leading candidate" />
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.5}
                  sx={{
                    p: 2,
                    alignItems: { sm: "center" },
                    justifyContent: "space-between",
                  }}
                >
                  <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                    <GoldStar size={26} />
                    <Box>
                      <Typography
                        sx={{
                          fontFamily: uefa.fontDisplay,
                          fontSize: { xs: "2rem", sm: "2.5rem" },
                          letterSpacing: "0.04em",
                          lineHeight: 1,
                          color: uefa.ink,
                        }}
                      >
                        {motmLeader.name}
                      </Typography>
                      <Typography sx={{ color: uefa.inkSoft, mt: 0.4, fontSize: 13 }}>
                        {motmLeader.position} · {motmLeader.teamName}
                      </Typography>
                    </Box>
                  </Stack>
                  <Box
                    sx={{
                      px: 2,
                      py: 1,
                      border: `1px solid ${uefa.gold}`,
                      bgcolor: uefa.goldSoft,
                      borderRadius: 1,
                      textAlign: "center",
                      minWidth: 96,
                    }}
                  >
                    <Typography
                      sx={{ fontSize: 10, letterSpacing: "0.16em", color: uefa.inkSoft, fontWeight: 700 }}
                    >
                      VOTES
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: uefa.fontDisplay,
                        fontSize: "2.4rem",
                        lineHeight: 1,
                        color: uefa.ink,
                      }}
                    >
                      {motmLeader.votes}
                    </Typography>
                  </Box>
                </Stack>
              </UefaPanel>
            ) : (
              <Alert severity="info">No Player of the Match votes yet.</Alert>
            )}

            <DataTable title="Leaderboard" headers={["#", "Player", "Team", "Votes"]}>
              {data.motm.leaderboard.map((row, i) => (
                <Box component="tr" key={row.playerId}>
                  <Box component="td" sx={{ ...tdSx, fontWeight: 800, color: uefa.inkSoft }}>
                    {i + 1}
                  </Box>
                  <Box component="td" sx={tdSx}>
                    <Box component="strong">{row.name}</Box>
                    <Typography component="span" sx={{ ml: 1, color: uefa.inkSoft, fontSize: 12 }}>
                      {row.position}
                    </Typography>
                  </Box>
                  <Box component="td" sx={{ ...tdSx, color: uefa.inkSoft }}>
                    {row.teamName}
                  </Box>
                  <Box component="td" sx={{ ...tdSx, fontWeight: 800 }}>
                    {row.votes}
                  </Box>
                </Box>
              ))}
              {data.motm.leaderboard.length === 0 && (
                <EmptyRow span={4} label="No votes yet" />
              )}
            </DataTable>

            <DataTable title="Individual picks" headers={["When", "Fan", "Pick", "Team"]}>
              {data.motm.votes.map((v) => (
                <Box component="tr" key={v.id}>
                  <Box component="td" sx={{ ...tdSx, color: uefa.inkSoft, whiteSpace: "nowrap" }}>
                    {new Date(v.createdAt).toLocaleString()}
                  </Box>
                  <Box component="td" sx={tdSx}>@{v.username}</Box>
                  <Box component="td" sx={{ ...tdSx, fontWeight: 700 }}>
                    {v.playerName}
                  </Box>
                  <Box component="td" sx={{ ...tdSx, color: uefa.inkSoft }}>
                    {v.teamName}
                  </Box>
                </Box>
              ))}
              {data.motm.votes.length === 0 && <EmptyRow span={4} label="No picks yet" />}
            </DataTable>
          </Stack>
        )}

        {tab === 1 && (
          <DataTable
            title="Predictions submitted"
            headers={["When", "Fan", "Player", "OVR", "G / A / T / S", "Note"]}
          >
            {data.predictions.map((p) => (
              <Box component="tr" key={p.id}>
                <Box component="td" sx={{ ...tdSx, color: uefa.inkSoft, whiteSpace: "nowrap" }}>
                  {new Date(p.createdAt).toLocaleString()}
                </Box>
                <Box component="td" sx={tdSx}>@{p.username}</Box>
                <Box component="td" sx={tdSx}>
                  <Box component="strong">{p.playerName}</Box>
                  <Typography component="div" sx={{ fontSize: 11, color: uefa.inkSoft }}>
                    {p.position} · {p.teamName}
                  </Typography>
                </Box>
                <Box component="td" sx={tdSx}>
                  <Box
                    component="span"
                    sx={{
                      display: "inline-block",
                      px: 0.85,
                      py: 0.25,
                      borderRadius: 0.5,
                      bgcolor: ovrColor(p.ovr),
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 13,
                    }}
                  >
                    {p.ovr}
                  </Box>
                </Box>
                <Box
                  component="td"
                  sx={{ ...tdSx, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}
                >
                  {p.stats.goals}/{p.stats.assists}/{p.stats.tackles}/{p.stats.saves}
                </Box>
                <Box component="td" sx={{ ...tdSx, maxWidth: 220, color: uefa.inkSoft }}>
                  {p.note || "—"}
                </Box>
              </Box>
            ))}
            {data.predictions.length === 0 && (
              <EmptyRow span={6} label="No predictions yet" />
            )}
          </DataTable>
        )}

        {tab === 2 && (
          <DataTable
            title="Community ratings"
            headers={["Player", "Team", "Ratings", "Avg OVR"]}
          >
            {data.playerRatings.map((r) => (
              <Box component="tr" key={r.playerId}>
                <Box component="td" sx={tdSx}>
                  <Box component="strong">{r.name}</Box>
                  <Typography component="span" sx={{ ml: 1, color: uefa.inkSoft, fontSize: 12 }}>
                    {r.position}
                  </Typography>
                </Box>
                <Box component="td" sx={{ ...tdSx, color: uefa.inkSoft }}>
                  {r.teamName}
                </Box>
                <Box component="td" sx={tdSx}>{r.count}</Box>
                <Box component="td" sx={{ ...tdSx, fontWeight: 800 }}>{r.avgOvr ?? "—"}</Box>
              </Box>
            ))}
            {data.playerRatings.length === 0 && (
              <EmptyRow span={4} label="No ratings yet" />
            )}
          </DataTable>
        )}

        {tab === 3 && (
          <DataTable
            title="Registered fans"
            headers={["Name", "Username", "Email", "Joined"]}
          >
            {data.users.map((u) => (
              <Box component="tr" key={u.id}>
                <Box component="td" sx={{ ...tdSx, fontWeight: 600 }}>{u.name}</Box>
                <Box component="td" sx={tdSx}>@{u.username}</Box>
                <Box component="td" sx={{ ...tdSx, color: uefa.inkSoft }}>{u.email}</Box>
                <Box component="td" sx={{ ...tdSx, color: uefa.inkSoft }}>
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                </Box>
              </Box>
            ))}
            {data.users.length === 0 && <EmptyRow span={4} label="No users yet" />}
          </DataTable>
        )}

        {tab === 4 && (
          <Stack spacing={1}>
            {data.banter.map((b) => (
              <UefaPanel key={b.id} sx={{ p: 1.5 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ justifyContent: "space-between", mb: 0.5 }}
                >
                  <Typography sx={{ fontWeight: 700, color: uefa.ink }}>
                    @{b.username}
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: uefa.inkSoft }}>
                    {new Date(b.createdAt).toLocaleString()}
                  </Typography>
                </Stack>
                <Typography sx={{ color: uefa.ink, fontSize: 14 }}>{b.body}</Typography>
              </UefaPanel>
            ))}
            {data.banter.length === 0 && <Alert severity="info">No banter yet.</Alert>}
          </Stack>
        )}
      </Box>
    </Box>
  );
}
