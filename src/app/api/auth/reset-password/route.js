import crypto from "crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { successResponse, errorResponse } from "@/lib/utils";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";
import { rateLimit } from "@/lib/rate-limit";
import { asPassword, asString, PASSWORD_MIN_LENGTH } from "@/lib/validation";

export async function POST(request) {
  const limited = rateLimit(request, "reset-password", 10);
  if (limited) return limited;

  const body = await request.json().catch(() => ({}));
  const token = asString(body.token);
  const password = asPassword(body.password);

  if (!token || !body.password) {
    return errorResponse("Missing token or new password", 400);
  }
  if (!password) {
    return errorResponse(`Password must be at least ${PASSWORD_MIN_LENGTH} characters`, 400);
  }

  await connectToDatabase();

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const resetToken = await PasswordResetToken.findOne({ tokenHash, expiresAt: { $gt: new Date() } });
  if (!resetToken) {
    return errorResponse("Invalid or expired reset token", 400);
  }

  const user = await User.findById(resetToken.user);
  if (!user) {
    return errorResponse("Invalid or expired reset token", 400);
  }

  user.password = password;
  await user.save();

  await PasswordResetToken.deleteMany({ user: user._id });

  return successResponse(null, "Password updated. You can now log in.");
}
