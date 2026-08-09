export type PositionCode =
  | "GK"
  | "LB"
  | "CB"
  | "RB"
  | "LWB"
  | "RWB"
  | "CDM"
  | "CM"
  | "CAM"
  | "LM"
  | "RM"
  | "LW"
  | "RW"
  | "CF"
  | "ST";

export type TeamKey = "green" | "blue";

export interface PlayerSpot {
  id: string;
  name: string;
  position: PositionCode;
  /** 0–100 across pitch width (viewer perspective) */
  x: number;
  /** 0–100 from attack (top) to goal (bottom) */
  y: number;
}

/** Named substitute — no pitch coordinates; shown on the bench strip. */
export interface BenchPlayer {
  id: string;
  name: string;
}

export interface TeamLineup {
  key: TeamKey;
  name: string;
  formation: string;
  jerseyColor: string;
  jerseyAccent: string;
  gkColor: string;
  titleColor: string;
  players: PlayerSpot[];
  /** Bench / substitutes for this XI. */
  subs: BenchPlayer[];
}

export interface MatchData {
  id: string;
  title: string;
  teams: TeamLineup[];
}

export type OutfieldAttrs = {
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
};

export type GkAttrs = {
  div: number;
  han: number;
  kic: number;
  ref: number;
  spd: number;
  pos: number;
};

export type FifaAttrs = OutfieldAttrs | GkAttrs;

export interface PredictionPayload {
  playerId: string;
  matchId: string;
  teamKey: TeamKey;
  stats: {
    goals: number;
    assists: number;
    tackles: number;
    saves: number;
  };
  fifaAttrs: FifaAttrs;
  ovr: number;
  note?: string;
}

export interface BanterItem {
  id: string;
  matchId: string;
  userId: string;
  username: string;
  body: string;
  createdAt: string;
}

export interface PredictionItem {
  id: string;
  matchId: string;
  playerId: string;
  teamKey: TeamKey;
  userId: string;
  username: string;
  stats: PredictionPayload["stats"];
  fifaAttrs: FifaAttrs;
  ovr: number;
  note?: string;
  createdAt: string;
}

export interface MotmVoteItem {
  id: string;
  matchId: string;
  playerId: string;
  teamKey: TeamKey;
  userId: string;
  username: string;
  createdAt: string;
}

export interface MotmLeaderRow {
  playerId: string;
  teamKey: TeamKey;
  votes: number;
}

/** One `GET /api/motm` reading of the ballot. */
export interface MotmSnapshot {
  votes: MotmVoteItem[];
  leaderboard: MotmLeaderRow[];
  /** The signed-in person's vote, or null when they haven't voted. */
  mine: MotmVoteItem | null;
  total: number;
}

export interface PlayerRatingSummary {
  playerId: string;
  teamKey: TeamKey;
  /** How many people have reviewed this player. */
  count: number;
  /** Plain average of submitted reviews — null when there are none. */
  avgOvr: number | null;
  avgAttrs: FifaAttrs | null;
  /** What the UI shows: the review average, or the default 70 stat sheet. */
  displayOvr: number;
  displayAttrs: FifaAttrs;
  /** True while the shown numbers are still the defaults, not real reviews. */
  isDefault: boolean;
}

export interface TeamStrength {
  teamKey: TeamKey;
  avgOvr: number | null;
  ratedCount: number;
}
