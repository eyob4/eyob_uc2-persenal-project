import { connectToDatabase } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/auth";
import { requireRole } from "@/lib/permissions";
import { successResponse, errorResponse } from "@/lib/utils";
import Class from "@/models/Class";
import { withErrorHandling, parseJsonBody } from "@/lib/apiHandler";

async function getHandler(request) {
  const user = await getAuthUser(request);
  const denied = requireRole(user, []);
  if (denied) return denied;

  await connectToDatabase();
  const classes = await Class.find().populate("classTeacherId");
  return successResponse(classes);
}

async function postHandler(request) {
  const user = await getAuthUser(request);
  const denied = requireRole(user, ["admin"]);
  if (denied) return denied;

  const body = await parseJsonBody(request);
  const { name, classTeacherId } = body;
  if (!name) {
    return errorResponse("Class name is required", 400);
  }

  await connectToDatabase();
  const created = await Class.create({ name, classTeacherId: classTeacherId || undefined });
  return successResponse(created, "Class created", { status: 201 });
}

export const GET = withErrorHandling(getHandler, "api/classes");
export const POST = withErrorHandling(postHandler, "api/classes");
