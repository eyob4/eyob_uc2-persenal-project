import { withAuth } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Class from "@/models/Class";

export const GET = withAuth([], async () => {
  const classes = await Class.find().populate("classTeacherId");
  return successResponse(classes);
});

export const POST = withAuth(["admin"], async ({ body }) => {
  const { name, classTeacherId } = body;
  if (!name) {
    return errorResponse("Class name is required", 400);
  }

  const created = await Class.create({ name, classTeacherId: classTeacherId || undefined });
  return successResponse(created, "Class created", { status: 201 });
});
