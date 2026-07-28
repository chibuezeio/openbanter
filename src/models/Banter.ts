import mongoose, { Schema, models, model } from "mongoose";

export interface IBanter {
  _id: mongoose.Types.ObjectId;
  matchId: string;
  userId: mongoose.Types.ObjectId;
  username: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
}

const BanterSchema = new Schema<IBanter>(
  {
    matchId: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    body: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

export const Banter = models.Banter || model<IBanter>("Banter", BanterSchema);
