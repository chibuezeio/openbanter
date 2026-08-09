import mongoose, { Schema, models, model } from "mongoose";
import type { PositionCode, TeamKey } from "@/types";

const PlayerSpotSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    position: { type: String, required: true },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
  },
  { _id: false }
);

const BenchPlayerSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
  },
  { _id: false }
);

const TeamSchema = new Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true },
    formation: { type: String, required: true },
    jerseyColor: { type: String, required: true },
    jerseyAccent: { type: String, required: true },
    gkColor: { type: String, required: true },
    titleColor: { type: String, required: true },
    players: { type: [PlayerSpotSchema], required: true },
    subs: { type: [BenchPlayerSchema], default: [] },
  },
  { _id: false }
);

export interface IMatch {
  _id: mongoose.Types.ObjectId;
  slug: string;
  title: string;
  teams: {
    key: TeamKey;
    name: string;
    formation: string;
    jerseyColor: string;
    jerseyAccent: string;
    gkColor: string;
    titleColor: string;
    players: {
      id: string;
      name: string;
      position: PositionCode;
      x: number;
      y: number;
    }[];
    subs: { id: string; name: string }[];
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const MatchSchema = new Schema<IMatch>(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    teams: { type: [TeamSchema], required: true },
  },
  { timestamps: true }
);

export const Match = models.Match || model<IMatch>("Match", MatchSchema);
