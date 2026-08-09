import { connectToDatabase } from "@/lib/mongodb";
import { successResponse, errorResponse } from "@/lib/utils";
import { createRoleProfile } from "@/lib/profiles";
import { rateLimit } from "@/lib/rate-limit";
import {
  asEmail,
  asPassword,
  asRole,
  asString,
  PASSWORD_MIN_LENGTH,
  SELF_SIGNUP_ROLES,
} from "@/lib/validation";
import User from "@/models/User";

export async function POST(request) {
  const limited = rateLimit(request, "register", 10);
  if (limited) return limited;

  const body = await request.json().catch(() => ({}));
  const name = asString(body.name);
  const email = asEmail(body.email);
  const password = asPassword(body.password);
  const role = asRole(body.role ?? "student", SELF_SIGNUP_ROLES);

  if (!name || !body.email || !body.password) {
    return errorResponse("Missing required fields", 400);
  }
  if (!email) {
    return errorResponse("A valid email address is required", 400);
  }
  if (!password) {
    return errorResponse(`Password must be at least ${PASSWORD_MIN_LENGTH} characters`, 400);
  }
  if (!role) {
    return errorResponse("Accounts with that role can only be created by an administrator", 403);
  }

  await connectToDatabase();

  const existing = await User.findOne({ email });
  if (existing) {
    return errorResponse("Email already registered", 400);
  }

  const user = await User.create({ name, email, password, role });
  await createRoleProfile(role, user._id);

  return successResponse(
    { user: { id: user._id, name: user.name, email: user.email, role: user.role } },
    "User registered",
    { status: 201 }
  );
}
