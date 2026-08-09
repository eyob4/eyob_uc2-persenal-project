import { connectToDatabase } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/auth";
import { requireRole } from "@/lib/permissions";
import { successResponse, errorResponse } from "@/lib/utils";
import Teacher from "@/models/Teacher";
import { withErrorHandling, parseJsonBody } from "@/lib/apiHandler";

async function putHandler(request, { params }) {
  const user = await getAuthUser(request);
  const denied = requireRole(user, ["admin"]);
  if (denied) return denied;

  const { id } = await params;
  const body = await parseJsonBody(request);
  const { qualification, joiningDate } = body;

  await connectToDatabase();
  const updated = await Teacher.findByIdAndUpdate(
    id,
    { qualification, joiningDate: joiningDate || undefined },
    { new: true, runValidators: true }
  ).populate("userId", "name email");

  if (!updated) {
    return errorResponse("Teacher not found", 404);
  }
  return successResponse(updated, "Teacher updated");
}

async function deleteHandler(request, { params }) {
  const user = await getAuthUser(request);
  const denied = requireRole(user, ["admin"]);
  if (denied) return denied;

  const { id } = await params;
  await connectToDatabase();
  const deleted = await Teacher.findByIdAndDelete(id);
  if (!deleted) {
    return errorResponse("Teacher not found", 404);
  }
  return successResponse(null, "Teacher removed");
}

export const PUT = withErrorHandling(putHandler, "api/teachers/[id]");
export const DELETE = withErrorHandling(deleteHandler, "api/teachers/[id]");
