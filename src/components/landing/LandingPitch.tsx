"use client";

import { Box, Typography } from "@mui/material";
import type { TeamLineup } from "@/types";
import { JerseyIcon } from "@/components/lineup/JerseyIcon";
import { SubsBench } from "@/components/lineup/SubsBench";
import { mapToTrapezoid } from "@/components/lineup/PlayerMarker";
import { brand } from "@/lib/theme";

type Props = {
  team: TeamLineup;
  /** Compact hero treatment vs full announcement board. */
  compact?: boolean;
};

/** Read-only pitch graphic for the PH Pitch announcement — no ratings, no taps. */
export function LandingPitch({ team, compact = false }: Props) {
  return (
    <Box
      className="ph-pitch"
      data-team={team.key}
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: compact ? 280 : { xs: 420, sm: 480, md: 520 },
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        bgcolor: brand.surface,
      }}
    >
      {!compact && (
        <Box
          className="ph-pitch-header"
          sx={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: { xs: 1.25, sm: 1.75 },
            py: 1.1,
            borderBottom: `1px solid ${brand.line}`,
          }}
        >
          <Box sx={{ width: 4, alignSelf: "stretch", bgcolor: team.titleColor }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: brand.fontDisplay,
                fontSize: { xs: "1.35rem", sm: "1.6rem" },
                letterSpacing: "0.05em",
                color: brand.ink,
                lineHeight: 1,
              }}
              noWrap
            >
              {team.name.toUpperCase()}
            </Typography>
            <Typography
              sx={{
                mt: 0.3,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: brand.inkSoft,
              }}
            >
              {team.formation} · STARTING XI
            </Typography>
          </Box>
        </Box>
      )}

      <Box
        sx={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          // Deep “sky” behind the far goal — where LINEUP11 parks the bench.
          bgcolor: brand.deep,
        }}
      >
        <SubsBench
          subs={team.subs ?? []}
          jerseyColor={team.jerseyColor}
          compact={compact}
        />

        <Box
          sx={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            top: (team.subs?.length ?? 0) > 0 ? { xs: "15%", sm: "14%" } : 0,
            px: { xs: 0.5, sm: 1 },
            pt: 0.5,
            pb: 0.75,
            bgcolor: brand.pitchB,
          }}
        >
        <Box
          className="ph-pitch-surface"
          component="svg"
          viewBox="0 0 100 140"
          preserveAspectRatio="none"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <defs>
            <pattern
              id={`land-grass-${team.key}`}
              patternUnits="userSpaceOnUse"
              width="10"
              height="140"
            >
              <rect width="5" height="140" fill={brand.pitchA} />
              <rect x="5" width="5" height="140" fill={brand.pitchB} />
            </pattern>
          </defs>
          <polygon
            points="20,2 80,2 100,140 0,140"
            fill={`url(#land-grass-${team.key})`}
          />
          <polygon
            points="20,2 80,2 100,140 0,140"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.7"
          />
          <line
            x1="8"
            y1="71"
            x2="92"
            y2="71"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
          <circle
            cx="50"
            cy="71"
            r="9.5"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
          <circle cx="50" cy="71" r="0.7" fill={brand.pitchLine} />
          <rect
            x="30"
            y="2"
            width="40"
            height="13"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
          <rect
            x="24"
            y="122"
            width="52"
            height="16"
            fill="none"
            stroke={brand.pitchLine}
            strokeWidth="0.5"
          />
        </Box>

        <Box sx={{ position: "absolute", inset: 0 }}>
          {team.players.map((player) => {
            const depth = player.y / 100;
            const scale = 0.78 + depth * 0.28;
            const jerseySize = compact ? 26 + depth * 8 : 30 + depth * 10;
            const { left, top } = mapToTrapezoid(player.x, player.y);
            const isGk = player.position === "GK";

            return (
              <Box
                key={player.id}
                sx={{
                  position: "absolute",
                  left: `${left}%`,
                  top: `${top}%`,
                  transform: `translate(-50%, -90%) scale(${scale})`,
                  zIndex: Math.round(5 + depth * 20),
                  width: compact ? 64 : 72,
                  pointerEvents: "none",
                }}
              >
                {/* Inner wrapper so GSAP can animate without fighting layout transform */}
                <Box
                  className="ph-player"
                  data-line={
                    player.position === "GK"
                      ? "gk"
                      : ["LB", "CB", "RB", "LWB", "RWB"].includes(player.position)
                        ? "def"
                        : ["CDM", "CM", "CAM", "LM", "RM"].includes(
                              player.position
                            )
                          ? "mid"
                          : "att"
                  }
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "2px",
                    willChange: "transform, opacity",
                  }}
                >
                  <JerseyIcon
                    color={isGk ? team.gkColor : team.jerseyColor}
                    size={jerseySize}
                  />
                  <Box
                    sx={{
                      px: 0.55,
                      py: "1px",
                      borderRadius: 0.4,
                      bgcolor: "#0A1F44",
                      maxWidth: "100%",
                      textAlign: "center",
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: compact ? 8.5 : { xs: 9, sm: 10.5 },
                        color: "#FFFFFF",
                        lineHeight: 1.15,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {player.name}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: compact ? 7.5 : 8,
                        color: "rgba(255,255,255,0.68)",
                        letterSpacing: "0.08em",
                        fontWeight: 600,
                        lineHeight: 1.2,
                      }}
                    >
                      {player.position}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
        </Box>
      </Box>
    </Box>
  );
}
