import { connectToDatabase } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/auth";
import { requireRole, ownsChild } from "@/lib/permissions";
import { successResponse, errorResponse, parseBody } from "@/lib/utils";
import Student from "@/models/Student";
import Parent from "@/models/Parent";

/**
 * Wraps a route handler with the auth, role check and database connection that
 * every entity route needs. The handler receives the resolved user, the awaited
 * route params and the parsed JSON body (empty object for bodyless requests).
 */
export function withAuth(allowedRoles, handler) {
  return async function handle(request, context = {}) {
    const user = await getAuthUser(request);
    const denied = requireRole(user, allowedRoles);
    if (denied) return denied;

    const params = context.params ? await context.params : {};
    const body = await parseBody(request);

    await connectToDatabase();
    return handler({ request, user, params, body });
  };
}

export async function updateById(Model, id, update, { label, populate = [], select, message } = {}) {
  let query = Model.findByIdAndUpdate(id, update, { new: true });
  if (select) {
    query = query.select(select);
  }
  for (const args of populate) {
    query = query.populate(...(Array.isArray(args) ? args : [args]));
  }

  const updated = await query;
  if (!updated) {
    return errorResponse(`${label} not found`, 404);
  }
  return successResponse(updated, message || `${label} updated`);
}

export async function deleteById(Model, id, { label } = {}) {
  const deleted = await Model.findByIdAndDelete(id);
  if (!deleted) {
    return errorResponse(`${label} not found`, 404);
  }
  return successResponse(null, `${label} removed`);
}

/**
 * Builds the student-scoped query for records owned by a student (grades, fees,
 * attendance). Students only ever see their own records, parents only their
 * children's, and staff see everything.
 *
 * Returns either `{ error }` or `{ query, includeStudentDetails }`, where
 * `includeStudentDetails` marks the cases where several students can appear in
 * the result and the student document is worth populating.
 */
export async function resolveStudentScope(user, studentId, { parentRequiresStudentId = false } = {}) {
  if (user.role === "student") {
    const own = await Student.findOne({ userId: user._id });
    if (!own || (studentId && studentId !== own._id.toString())) {
      return { error: errorResponse("Forbidden", 403) };
    }
    return { query: { studentId: own._id }, includeStudentDetails: false };
  }

  if (user.role === "parent") {
    if (!studentId && parentRequiresStudentId) {
      return { error: errorResponse("studentId is required", 400) };
    }

    const parent = await Parent.findOne({ userId: user._id });
    if (studentId) {
      if (!ownsChild(parent, studentId)) {
        return { error: errorResponse("Forbidden: not your child", 403) };
      }
      return { query: { studentId }, includeStudentDetails: false };
    }
    return { query: { studentId: { $in: parent?.children || [] } }, includeStudentDetails: true };
  }

  return { query: studentId ? { studentId } : {}, includeStudentDetails: true };
}

export const STUDENT_WITH_USER = { path: "studentId", populate: { path: "userId", select: "name email" } };
export const PARENT_WITH_USER = { path: "parentId", populate: { path: "userId", select: "name email" } };
export const CHILDREN_WITH_USER = {
  path: "children",
  populate: [{ path: "userId", select: "name email" }, { path: "classId" }],
};

/** Populates the references every Student payload is expected to carry. */
export function withStudentDetails(query) {
  return query.populate("userId", "name email").populate("classId").populate(PARENT_WITH_USER);
}
