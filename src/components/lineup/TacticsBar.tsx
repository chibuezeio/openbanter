"use client";

import { Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import OpenWithIcon from "@mui/icons-material/OpenWith";
import type { TeamKey, TeamLineup } from "@/types";
import { FORMATION_NAMES, isFormationName, type FormationName } from "@/lib/formations";
import { brand } from "@/lib/theme";

type Props = {
  teams: TeamLineup[];
  moveMode: boolean;
  onToggleMoveMode: () => void;
  onFormationChange: (teamKey: TeamKey, formation: FormationName) => void;
  onReset: () => void;
  anyCustom: boolean;
};

export function TacticsBar({
  teams,
  moveMode,
  onToggleMoveMode,
  onFormationChange,
  onReset,
  anyCustom,
}: Props) {
  return (
    <Box
      sx={{
        bgcolor: brand.surface,
        border: `1px solid ${moveMode ? brand.accent : brand.line}`,
        borderRadius: 1,
        px: { xs: 1.25, sm: 1.75 },
        py: 1.25,
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={{ xs: 1.25, md: 2 }}
        sx={{ alignItems: { md: "center" }, justifyContent: "space-between" }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: brand.accent,
            }}
          >
            TACTICS BOARD
          </Typography>
          <Typography sx={{ mt: 0.2, fontSize: 13, color: brand.inkSoft }}>
            Reshape either XI in your own view — nothing here is saved or shared.
          </Typography>
        </Box>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{ alignItems: { sm: "center" }, flexShrink: 0 }}
        >
          {teams.map((team) => (
            <TextField
              key={team.key}
              select
              label={team.name}
              value={isFormationName(team.formation) ? team.formation : ""}
              onChange={(e) => {
                if (isFormationName(e.target.value)) {
                  onFormationChange(team.key, e.target.value);
                }
              }}
              sx={{ minWidth: { sm: 150 } }}
            >
              {!isFormationName(team.formation) && (
                <MenuItem value="" disabled>
                  {team.formation}
                </MenuItem>
              )}
              {FORMATION_NAMES.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TextField>
          ))}

          <Button
            variant={moveMode ? "contained" : "outlined"}
            onClick={onToggleMoveMode}
            startIcon={<OpenWithIcon fontSize="small" />}
            sx={{ whiteSpace: "nowrap", fontWeight: 700 }}
          >
            {moveMode ? "Done moving" : "Move players"}
          </Button>

          <Button
            onClick={onReset}
            disabled={!anyCustom}
            sx={{ color: brand.inkSoft, whiteSpace: "nowrap" }}
          >
            Reset
          </Button>
        </Stack>
      </Stack>

      {moveMode && (
        <Typography
          sx={{
            mt: 1,
            fontSize: 12,
            fontWeight: 600,
            color: brand.accent,
          }}
        >
          Drag any player to a new spot (arrow keys nudge a focused one). Tap
          “Done moving” to go back to rating players.
        </Typography>
      )}
    </Box>
  );
}
