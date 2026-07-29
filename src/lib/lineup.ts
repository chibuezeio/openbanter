import type { MatchData, PositionCode, TeamKey } from "@/types";

export type LineupPlayer = {
  id: string;
  name: string;
  position: PositionCode;
  teamKey: TeamKey;
  teamName: string;
  jerseyColor: string;
};

/** Both XIs in one list, each player carrying the team they belong to. */
export function lineupPlayers(match: MatchData): LineupPlayer[] {
  return match.teams.flatMap((team) =>
    team.players.map((player) => ({
      id: player.id,
      name: player.name,
      position: player.position,
      teamKey: team.key,
      teamName: team.name,
      jerseyColor: team.jerseyColor,
    }))
  );
}

export function lineupPlayerMap(match: MatchData): Map<string, LineupPlayer> {
  return new Map(lineupPlayers(match).map((player) => [player.id, player]));
}
