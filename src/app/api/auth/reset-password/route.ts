import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import {
  RESET_PASSWORD_MAX,
  RESET_PASSWORD_MIN,
  hashResetToken,
} from "@/lib/password-reset";
import { PasswordResetToken } from "@/models/PasswordResetToken";
import { User } from "@/models/User";

const schema = z.object({
  token: z.string().min(20),
  password: z
    .string()
    .min(RESET_PASSWORD_MIN, `Password must be at least ${RESET_PASSWORD_MIN} characters`)
    .max(RESET_PASSWORD_MAX),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    await connectDB();

    const tokenHash = hashResetToken(body.token);
    const record = await PasswordResetToken.findOne({ tokenHash });

    if (
      !record ||
      record.usedAt ||
      record.expiresAt.getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Request a new one." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await User.findByIdAndUpdate(
      record.userId,
      { $set: { passwordHash } },
      { new: true }
    );

    if (!user) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Request a new one." },
        { status: 400 }
      );
    }

    record.usedAt = new Date();
    await record.save();

    // Any other outstanding tokens for this account are dead weight.
    await PasswordResetToken.deleteMany({
      userId: record.userId,
      _id: { $ne: record._id },
      usedAt: { $exists: false },
    });

    return NextResponse.json({
      ok: true,
      email: user.email,
      message: "Password updated. You can sign in now.",
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    console.error(err);
    return NextResponse.json(
      { error: "Could not reset password" },
      { status: 500 }
    );
  }
}
