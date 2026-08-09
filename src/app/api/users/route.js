import { withAuth } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import { createUserWithProfile, publicUser } from "@/lib/profiles";
import User from "@/models/User";
import Student from "@/models/Student";
import Parent from "@/models/Parent";

export const GET = withAuth(["admin"], async () => {
  const users = await User.find().select("-password").lean();

  const studentUserIds = users.filter((u) => u.role === "student").map((u) => u._id);
  const parentUserIds = users.filter((u) => u.role === "parent").map((u) => u._id);

  const students = await Student.find({ userId: { $in: studentUserIds } }).lean();
  const parents = await Parent.find({ userId: { $in: parentUserIds } }).lean();

  const studentByUser = new Map(students.map((s) => [s.userId.toString(), s]));
  const parentByUser = new Map(parents.map((p) => [p.userId.toString(), p]));

  const enriched = users.map((u) => ({
    ...u,
    student: studentByUser.get(u._id.toString()) || null,
    children: parentByUser.get(u._id.toString())?.children || [],
  }));

  return successResponse(enriched);
});

export const POST = withAuth(["admin"], async ({ body }) => {
  const { name, email, password, role } = body;
  if (!name || !email || !password || !role) {
    return errorResponse("Missing required fields", 400);
  }

  const { error, user: created } = await createUserWithProfile({ name, email, password, role });
  if (error) return error;

  return successResponse(publicUser(created), "Created user", { status: 201 });
});
