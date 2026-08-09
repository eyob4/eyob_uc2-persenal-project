import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import Parent from "@/models/Parent";
import User from "@/models/User";

/**
 * Creates the role profile for a freshly created user, deleting that user again
 * if the profile can't be created. Without the rollback a failure here leaves a
 * login-able account with no profile doc, which every role-scoped route then
 * treats as "no data" rather than as the error it is.
 */
export async function createRoleProfile(role, userId) {
  try {
    if (role === "student") return await Student.create({ userId });
    if (role === "teacher") return await Teacher.create({ userId });
    if (role === "parent") return await Parent.create({ userId });
    return null;
  } catch (error) {
    await User.findByIdAndDelete(userId).catch((cleanupError) => {
      console.error("[profiles] failed to roll back user after profile creation error:", cleanupError);
    });
    throw error;
  }
}
