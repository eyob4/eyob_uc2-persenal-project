import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import Parent from "@/models/Parent";
import User from "@/models/User";
import { errorResponse } from "@/lib/utils";

export async function createRoleProfile(role, userId) {
  if (role === "student") return Student.create({ userId });
  if (role === "teacher") return Teacher.create({ userId });
  if (role === "parent") return Parent.create({ userId });
  return null;
}

/**
 * Creates a user together with its role profile, rejecting duplicate emails.
 * Returns either `{ error }` or `{ user }`.
 */
export async function createUserWithProfile({ name, email, password, role }) {
  const existing = await User.findOne({ email });
  if (existing) {
    return { error: errorResponse("Email already registered", 400) };
  }

  const user = await User.create({ name, email, password, role });
  await createRoleProfile(role, user._id);
  return { user };
}

/** The user shape safe to return to clients. */
export function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}
