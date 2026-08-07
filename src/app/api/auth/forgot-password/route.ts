import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { sendMail, isSmtpConfigured } from "@/lib/mail";
import {
  RESET_TOKEN_TTL_MS,
  createResetToken,
  hashResetToken,
  resetPasswordUrl,
} from "@/lib/password-reset";
import { PasswordResetToken } from "@/models/PasswordResetToken";
import { User } from "@/models/User";

const schema = z.object({
  email: z.string().email(),
});

/** Same response either way so we don't leak whether an email is registered. */
const OK = {
  ok: true as const,
  message:
    "If that email is on a Lineup Banter account, we sent a reset link. It expires in an hour.",
};

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.trim().toLowerCase();

    await connectDB();
    const user = await User.findOne({ email }).lean();

    if (!user) {
      return NextResponse.json(OK);
    }

    // Soft throttle: don't mint a new token if one was issued in the last minute.
    const recent = await PasswordResetToken.findOne({
      email,
      usedAt: { $exists: false },
      createdAt: { $gt: new Date(Date.now() - 60_000) },
    }).lean();
    if (recent) {
      return NextResponse.json(OK);
    }

    // One active token per account — wipe older unused ones.
    await PasswordResetToken.deleteMany({
      email,
      usedAt: { $exists: false },
    });

    const token = createResetToken();
    const tokenHash = hashResetToken(token);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await PasswordResetToken.create({
      tokenHash,
      email,
      userId: user._id,
      expiresAt,
    });

    const url = resetPasswordUrl(token);
    const { delivered, logged } = await sendMail({
      to: email,
      subject: "Reset your Lineup Banter password",
      text: [
        "Reset your Lineup Banter password with this link:",
        url,
        "",
        "The link expires in one hour. If you didn't ask for this, you can ignore the email.",
      ].join("\n"),
      html: `
        <p>Reset your Lineup Banter password:</p>
        <p><a href="${url}">Choose a new password</a></p>
        <p style="color:#5A6B85;font-size:13px">This link expires in one hour. If you didn't ask for this, you can ignore the email.</p>
      `,
    });

    // Local testing without SMTP: surface the link once so the flow is usable.
    const exposeDevLink =
      process.env.NODE_ENV === "development" && logged && !isSmtpConfigured();

    return NextResponse.json({
      ...OK,
      ...(exposeDevLink ? { devResetUrl: url } : {}),
      ...(process.env.NODE_ENV === "development"
        ? { delivered }
        : {}),
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message ?? "Invalid email" },
        { status: 400 }
      );
    }
    console.error(err);
    return NextResponse.json(
      { error: "Could not start password reset" },
      { status: 500 }
    );
  }
}
