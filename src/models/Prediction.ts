import mongoose, { Schema, models, model } from "mongoose";
import type { TeamKey } from "@/types";

export interface IPrediction {
  _id: mongoose.Types.ObjectId;
  matchId: string;
  playerId: string;
  teamKey: TeamKey;
  userId: mongoose.Types.ObjectId;
  username: string;
  stats: {
    goals: number;
    assists: number;
    tackles: number;
    saves: number;
  };
  /** FIFA card attributes (PAC/SHO… or DIV/HAN…) */
  fifaAttrs: Record<string, number>;
  /** Computed / submitted overall 40–99 */
  ovr: number;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PredictionSchema = new Schema<IPrediction>(
  {
    matchId: { type: String, required: true, index: true },
    playerId: { type: String, required: true, index: true },
    teamKey: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    stats: {
      goals: { type: Number, default: 0, min: 0, max: 20 },
      assists: { type: Number, default: 0, min: 0, max: 20 },
      tackles: { type: Number, default: 0, min: 0, max: 50 },
      saves: { type: Number, default: 0, min: 0, max: 50 },
    },
    fifaAttrs: {
      type: Schema.Types.Mixed,
      required: true,
    },
    ovr: { type: Number, required: true, min: 40, max: 99 },
    note: { type: String, maxlength: 280 },
  },
  { timestamps: true }
);

PredictionSchema.index({ matchId: 1, playerId: 1, userId: 1 }, { unique: true });

export const Prediction =
  models.Prediction || model<IPrediction>("Prediction", PredictionSchema);
