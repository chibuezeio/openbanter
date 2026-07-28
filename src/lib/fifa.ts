import type { PositionCode } from "@/types";

export type OutfieldKey = "pac" | "sho" | "pas" | "dri" | "def" | "phy";
export type GkKey = "div" | "han" | "kic" | "ref" | "spd" | "pos";

export type OutfieldAttrs = Record<OutfieldKey, number>;
export type GkAttrs = Record<GkKey, number>;
export type FifaAttrs = OutfieldAttrs | GkAttrs;

export const OUTFIELD_LABELS: { key: OutfieldKey; label: string }[] = [
  { key: "pac", label: "PAC" },
  { key: "sho", label: "SHO" },
  { key: "pas", label: "PAS" },
  { key: "dri", label: "DRI" },
  { key: "def", label: "DEF" },
  { key: "phy", label: "PHY" },
];

export const GK_LABELS: { key: GkKey; label: string }[] = [
  { key: "div", label: "DIV" },
  { key: "han", label: "HAN" },
  { key: "kic", label: "KIC" },
  { key: "ref", label: "REF" },
  { key: "spd", label: "SPD" },
  { key: "pos", label: "POS" },
];

export const DEFAULT_OUTFIELD: OutfieldAttrs = {
  pac: 70,
  sho: 70,
  pas: 70,
  dri: 70,
  def: 70,
  phy: 70,
};

export const DEFAULT_GK: GkAttrs = {
  div: 70,
  han: 70,
  kic: 70,
  ref: 70,
  spd: 70,
  pos: 70,
};

export function isGkPosition(position: PositionCode) {
  return position === "GK";
}

export function defaultAttrs(position: PositionCode): FifaAttrs {
  return isGkPosition(position) ? { ...DEFAULT_GK } : { ...DEFAULT_OUTFIELD };
}

export function attrLabels(position: PositionCode) {
  return isGkPosition(position) ? GK_LABELS : OUTFIELD_LABELS;
}

/** Clamp to FIFA range; never returns NaN. */
export function safeAttr(n: unknown, fallback = 70): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.max(40, Math.min(99, Math.round(v)));
}

/** Normalize any raw payload into a complete attr set for the position. */
export function normalizeAttrs(
  position: PositionCode,
  raw?: Record<string, unknown> | null
): FifaAttrs {
  const defaults = defaultAttrs(position) as Record<string, number>;
  const out: Record<string, number> = { ...defaults };
  for (const { key } of attrLabels(position)) {
    out[key] = safeAttr(raw?.[key], defaults[key]);
  }
  return out as unknown as FifaAttrs;
}

/** Simplified FIFA-style weighted overall — always a finite 40–99. */
export function computeOvr(position: PositionCode, attrs: FifaAttrs): number {
  const a = normalizeAttrs(position, attrs as Record<string, unknown>);

  if (isGkPosition(position)) {
    const g = a as GkAttrs;
    return safeAttr(
      g.div * 0.24 +
        g.han * 0.22 +
        g.ref * 0.22 +
        g.pos * 0.14 +
        g.kic * 0.1 +
        g.spd * 0.08,
      70
    );
  }

  const o = a as OutfieldAttrs;
  const weights: Record<string, Partial<OutfieldAttrs>> = {
    CB: { def: 0.35, phy: 0.25, pas: 0.15, pac: 0.1, dri: 0.1, sho: 0.05 },
    LB: { def: 0.25, pac: 0.22, phy: 0.15, pas: 0.15, dri: 0.15, sho: 0.08 },
    RB: { def: 0.25, pac: 0.22, phy: 0.15, pas: 0.15, dri: 0.15, sho: 0.08 },
    LWB: { pac: 0.22, def: 0.2, pas: 0.18, dri: 0.18, phy: 0.14, sho: 0.08 },
    RWB: { pac: 0.22, def: 0.2, pas: 0.18, dri: 0.18, phy: 0.14, sho: 0.08 },
    CDM: { def: 0.28, pas: 0.22, phy: 0.2, dri: 0.12, pac: 0.1, sho: 0.08 },
    CM: { pas: 0.28, dri: 0.2, def: 0.15, phy: 0.15, pac: 0.12, sho: 0.1 },
    CAM: { pas: 0.26, dri: 0.24, sho: 0.2, pac: 0.12, phy: 0.1, def: 0.08 },
    LM: { pac: 0.24, dri: 0.22, pas: 0.2, sho: 0.14, phy: 0.12, def: 0.08 },
    RM: { pac: 0.24, dri: 0.22, pas: 0.2, sho: 0.14, phy: 0.12, def: 0.08 },
    LW: { pac: 0.26, dri: 0.24, sho: 0.2, pas: 0.14, phy: 0.1, def: 0.06 },
    RW: { pac: 0.26, dri: 0.24, sho: 0.2, pas: 0.14, phy: 0.1, def: 0.06 },
    CF: { sho: 0.3, dri: 0.22, pas: 0.16, pac: 0.14, phy: 0.12, def: 0.06 },
    ST: { sho: 0.35, pac: 0.2, dri: 0.18, phy: 0.15, pas: 0.08, def: 0.04 },
  };

  const w = weights[position] ?? weights.CM!;
  let sum = 0;
  let total = 0;
  (Object.keys(w) as OutfieldKey[]).forEach((key) => {
    const weight = w[key] ?? 0;
    sum += o[key] * weight;
    total += weight;
  });
  if (!total) return 70;
  return safeAttr(sum / total, 70);
}

export function ovrColor(ovr: number): string {
  const n = Number.isFinite(ovr) ? ovr : 70;
  if (n >= 85) return "#1B7A3A";
  if (n >= 75) return "#3D8B3D";
  if (n >= 65) return "#C4A000";
  return "#9A3412";
}

export function avgNumber(values: number[]): number | null {
  const clean = values.filter((n) => Number.isFinite(n));
  if (!clean.length) return null;
  return Math.round(clean.reduce((a, b) => a + b, 0) / clean.length);
}

export function avgAttrs(
  list: FifaAttrs[],
  position: PositionCode
): FifaAttrs | null {
  if (!list.length) return null;
  const labels = attrLabels(position);
  const out: Record<string, number> = {};
  for (const { key } of labels) {
    const vals = list.map((a) =>
      safeAttr((a as Record<string, number>)[key], 70)
    );
    out[key] = avgNumber(vals) ?? 70;
  }
  return out as unknown as FifaAttrs;
}

/**
 * Every player starts at a neutral baseline (as if a few "default" votes
 * were already cast). Real ratings blend into that baseline and gradually
 * outweigh it as more people rate — so a single submission never simply
 * replaces the shown number with the submitter's exact score, and every
 * player shows a rating from the start instead of "—".
 */
export const BASELINE_OVR = 68;
export const BASELINE_VOTES = 3;

function blend(values: number[], baseline: number, weight = BASELINE_VOTES): number {
  const clean = values.filter((n) => Number.isFinite(n));
  const totalWeight = clean.length + weight;
  const sum = clean.reduce((a, b) => a + b, 0) + baseline * weight;
  return safeAttr(sum / totalWeight, baseline);
}

/** Community OVR — blended with the neutral baseline, always defined. */
export function blendedOvr(ovrs: number[]): number {
  return blend(ovrs, BASELINE_OVR);
}

/** Community per-attribute averages — blended with position defaults. */
export function blendedAttrs(list: FifaAttrs[], position: PositionCode): FifaAttrs {
  const labels = attrLabels(position);
  const defaults = defaultAttrs(position) as Record<string, number>;
  const out: Record<string, number> = {};
  for (const { key } of labels) {
    const vals = list.map((a) => safeAttr((a as Record<string, number>)[key], defaults[key]));
    out[key] = blend(vals, defaults[key]);
  }
  return out as unknown as FifaAttrs;
}

export function coreStrengthLabel(ovr: number | null | undefined): string {
  if (ovr == null || !Number.isFinite(ovr)) return "Unrated";
  if (ovr >= 85) return "Elite";
  if (ovr >= 78) return "Strong";
  if (ovr >= 70) return "Solid";
  if (ovr >= 60) return "Developing";
  return "Weak";
}
