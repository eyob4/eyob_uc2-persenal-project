import crypto from "crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { successResponse } from "@/lib/utils";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";
import { rateLimit } from "@/lib/rate-limit";
import { asEmail } from "@/lib/validation";

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request) {
  const limited = rateLimit(request, "forgot-password", 5);
  if (limited) return limited;

  const body = await request.json().catch(() => ({}));
  const email = asEmail(body.email);

  if (!email) {
    return successResponse(null, "If that email is registered, a reset link has been sent.");
  }

  await connectToDatabase();
  const user = await User.findOne({ email });

  // Always respond the same way whether or not the email is registered, to avoid leaking which emails exist.
  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    await PasswordResetToken.create({
      user: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
    });

    // No email provider is wired up yet, so the link is only printed locally;
    // printing it on a deployed instance would hand out account takeovers.
    if (process.env.NODE_ENV === "development") {
      const origin = request.nextUrl.origin;
      console.log(`[password reset] ${email} -> ${origin}/reset-password?token=${rawToken}`);
    }
  }

  return successResponse(null, "If that email is registered, a reset link has been sent.");
}
