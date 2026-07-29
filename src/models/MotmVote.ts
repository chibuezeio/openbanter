import mongoose, { Schema, models, model } from "mongoose";
import type { TeamKey } from "@/types";

export interface IMotmVote {
  _id: mongoose.Types.ObjectId;
  matchId: string;
  playerId: string;
  teamKey: TeamKey;
  userId: mongoose.Types.ObjectId;
  username: string;
  createdAt: Date;
  updatedAt: Date;
}

const MotmVoteSchema = new Schema<IMotmVote>(
  {
    matchId: { type: String, required: true, index: true },
    playerId: { type: String, required: true, index: true },
    teamKey: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
  },
  { timestamps: true }
);

MotmVoteSchema.index({ matchId: 1, userId: 1 }, { unique: true });

export const MotmVote =
  models.MotmVote || model<IMotmVote>("MotmVote", MotmVoteSchema);
