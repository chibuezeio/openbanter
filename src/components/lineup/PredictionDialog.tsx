"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Slider,
  Stack,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { FifaAttrs, PlayerSpot, PredictionItem, TeamKey } from "@/types";
import { JerseyIcon } from "./JerseyIcon";
import { brand } from "@/lib/theme";
import {
  attrLabels,
  communityAttrs,
  communityOvr,
  computeOvr,
  DEFAULT_ATTR,
  defaultAttrs,
  defaultOvr,
  normalizeAttrs,
  ovrColor,
  safeAttr,
} from "@/lib/fifa";
import { oneRatingPerReviewer } from "@/lib/ratings";

type Props = {
  open: boolean;
  onClose: () => void;
  matchId: string;
  teamKey: TeamKey;
  player: PlayerSpot | null;
  jerseyColor: string;
  gkColor: string;
  onSaved: (prediction: PredictionItem) => void;
};

const emptyStats = { goals: 0, assists: 0, tackles: 0, saves: 0 };

export function PredictionDialog({
  open,
  onClose,
  matchId,
  teamKey,
  player,
  jerseyColor,
  gkColor,
  onSaved,
}: Props) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState(emptyStats);
  const [attrs, setAttrs] = useState<FifaAttrs>(defaultAttrs("CM"));
  const [note, setNote] = useState("");
  const [others, setOthers] = useState<PredictionItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isGk = player?.position === "GK";
  const labels = player ? attrLabels(player.position) : attrLabels("CM");
  const ovr = player
    ? computeOvr(player.position, normalizeAttrs(player.position, attrs as Record<string, unknown>))
    : 70;

  useEffect(() => {
    if (!open || !player) return;
    let cancelled = false;

    (async () => {
      setError(null);
      setStats(emptyStats);
      setAttrs(defaultAttrs(player.position));
      setNote("");
      try {
        const res = await fetch(
          `/api/predictions?matchId=${encodeURIComponent(matchId)}&playerId=${encodeURIComponent(player.id)}`
        );
        const data = (await res.json()) as PredictionItem[];
        if (cancelled || !Array.isArray(data)) return;
        const clean = oneRatingPerReviewer(
          data.filter(
            (p) =>
              p.fifaAttrs &&
              typeof p.ovr === "number" &&
              Number.isFinite(p.ovr)
          )
        );
        setOthers(clean);
        const mine = clean.find((p) => p.userId === session?.user?.id);
        if (mine?.fifaAttrs) {
          setAttrs(
            normalizeAttrs(
              player.position,
              mine.fifaAttrs as Record<string, unknown>
            )
          );
          setStats(mine.stats ?? emptyStats);
          setNote(mine.note ?? "");
        }
      } catch {
        if (!cancelled) setOthers([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, player, matchId, session?.user?.id]);

  // Plain average across the people who rated this player — one rating each —
  // falling back to the default stat sheet (every stat 70) while nobody has.
  const community = useMemo(() => {
    if (!player) return null;
    const ovrs = others.map((p) => p.ovr).filter((n) => Number.isFinite(n));
    const attrsList = others.map((p) =>
      normalizeAttrs(player.position, p.fifaAttrs as Record<string, unknown>)
    );
    const avgOvr = communityOvr(ovrs);
    const avgAttrs = communityAttrs(attrsList, player.position);
    return {
      count: others.length,
      ovr: avgOvr ?? defaultOvr(player.position),
      attrs: avgAttrs ?? defaultAttrs(player.position),
      isDefault: avgOvr == null,
    };
  }, [others, player]);

  function setAttr(key: string, value: number) {
    setAttrs(
      (prev) =>
        ({
          ...prev,
          [key]: safeAttr(value),
        }) as FifaAttrs
    );
  }

  async function handleSave() {
    if (status !== "authenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent("/match")}`);
      return;
    }
    if (!player) return;
    setSaving(true);
    setError(null);
    try {
      const cleanAttrs = normalizeAttrs(
        player.position,
        attrs as Record<string, unknown>
      );
      const cleanOvr = computeOvr(player.position, cleanAttrs);
      const res = await fetch("/api/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          playerId: player.id,
          teamKey,
          stats,
          fifaAttrs: cleanAttrs,
          ovr: cleanOvr,
          note: note.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      onSaved(data as PredictionItem);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ p: 0 }}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: "center",
            px: { xs: 2, sm: 2.5 },
            py: 1.5,
            bgcolor: brand.deep,
          }}
        >
          <JerseyIcon color={isGk ? gkColor : jerseyColor} size={38} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: brand.fontDisplay,
                fontSize: "1.7rem",
                letterSpacing: "0.04em",
                lineHeight: 1,
                color: "#FFFFFF",
              }}
            >
              {player?.name}
            </Typography>
            <Typography
              sx={{
                mt: 0.35,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.16em",
                color: brand.gold,
              }}
            >
              {player?.position} · RATE THIS PLAYER
            </Typography>
          </Box>
          <Box
            sx={{
              minWidth: 56,
              px: 1,
              py: 0.75,
              borderRadius: 0.5,
              bgcolor: ovrColor(ovr),
              color: "#fff",
              textAlign: "center",
            }}
          >
            <Typography sx={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.08em" }}>
              OVR
            </Typography>
            <Typography sx={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>
              {ovr}
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5 }}>
        {status !== "authenticated" && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Log in to submit your FIFA rating.
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {community && (
          <Box
            sx={{
              mb: 2,
              p: 1.5,
              border: `1px solid ${brand.line}`,
              bgcolor: brand.surfaceMuted,
              borderRadius: 1,
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1, flexWrap: "wrap" }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {community.isDefault ? "Default rating" : "Community rating"}
              </Typography>
              <Box
                sx={{
                  px: 0.75,
                  py: 0.25,
                  borderRadius: 0.5,
                  bgcolor: community.isDefault
                    ? brand.inkSoft
                    : ovrColor(community.ovr),
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                {community.ovr} OVR
              </Box>
              <Typography variant="caption" color="text.secondary">
                {community.isDefault
                  ? "No reviews yet — every stat starts at 70"
                  : `Average of ${community.count} review${community.count === 1 ? "" : "s"}`}
              </Typography>
            </Stack>
            {community.attrs && (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(6, 1fr)",
                  gap: 0.75,
                }}
              >
                {labels.map(({ key, label }) => (
                  <Box
                    key={key}
                    sx={{
                      textAlign: "center",
                      py: 0.5,
                      bgcolor: brand.surface,
                      border: `1px solid ${brand.line}`,
                      borderRadius: 0.5,
                    }}
                  >
                    <Typography sx={{ fontSize: 9, fontWeight: 700, color: brand.inkSoft }}>
                      {label}
                    </Typography>
                    <Typography sx={{ fontSize: 14, fontWeight: 800 }}>
                      {safeAttr(
                        (community.attrs as Record<string, number>)[key],
                        DEFAULT_ATTR
                      )}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        )}

        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
          Your FIFA attributes
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 1.25,
            mb: 2.5,
          }}
        >
          {labels.map(({ key, label }) => {
            const value = safeAttr((attrs as Record<string, number>)[key], 70);
            return (
              <Box
                key={key}
                sx={{
                  px: 1.25,
                  py: 1,
                  border: `1px solid ${brand.line}`,
                  borderRadius: 1,
                  bgcolor: brand.surface,
                }}
              >
                <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.25 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.06em" }}>
                    {label}
                  </Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 800, color: ovrColor(value) }}>
                    {value}
                  </Typography>
                </Stack>
                <Slider
                  size="small"
                  value={value}
                  min={40}
                  max={99}
                  step={1}
                  onChange={(_, v) => setAttr(key, v as number)}
                  sx={{
                    color: ovrColor(value),
                    py: 0.5,
                    "& .MuiSlider-thumb": { width: 14, height: 14 },
                  }}
                />
              </Box>
            );
          })}
        </Box>

        <Typography variant="subtitle2" sx={{ mb: 1, color: "text.secondary" }}>
          Match stats prediction
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.25}
          sx={{ mb: 2 }}
        >
          {(
            [
              ["goals", "Goals"],
              ["assists", "Assists"],
              ["tackles", "Tackles"],
              ["saves", "Saves"],
            ] as const
          ).map(([key, label]) => (
            <TextField
              key={key}
              label={label}
              type="number"
              fullWidth
              value={stats[key]}
              onChange={(e) =>
                setStats((s) => ({
                  ...s,
                  [key]: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              slotProps={{ htmlInput: { min: 0, max: 50 } }}
            />
          ))}
        </Stack>

        <TextField
          label="Quick note (optional)"
          fullWidth
          multiline
          minRows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="He's cooking tonight…"
          sx={{ mb: 1.5 }}
        />

        {others.length > 0 && (
          <>
            <Divider sx={{ mb: 1.25 }} />
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Squad takes
            </Typography>
            <Stack spacing={1} sx={{ maxHeight: 130, overflow: "auto" }}>
              {others.map((p) => (
                <Box
                  key={p.id}
                  sx={{
                    px: 1.25,
                    py: 1,
                    borderRadius: 1,
                    bgcolor: brand.surfaceMuted,
                    border: `1px solid ${brand.line}`,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    @{p.username} · {p.ovr} OVR
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    G{p.stats.goals} A{p.stats.assists} T{p.stats.tackles} S{p.stats.saves}
                    {p.note ? ` — ${p.note}` : ""}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={saving}>
          {status === "authenticated"
            ? saving
              ? "Saving…"
              : `Save ${ovr} OVR`
            : "Log in to rate"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
