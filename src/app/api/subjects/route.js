import { withAuth } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Subject from "@/models/Subject";

export const GET = withAuth([], async () => {
  const subjects = await Subject.find().populate("classId").populate("teacherId");
  return successResponse(subjects);
});

export const POST = withAuth(["admin"], async ({ body }) => {
  const { name, code, classId, teacherId } = body;
  if (!name || !code) {
    return errorResponse("Name and code are required", 400);
  }

  const existing = await Subject.findOne({ code });
  if (existing) {
    return errorResponse("Subject code already exists", 400);
  }

  const created = await Subject.create({ name, code, classId: classId || undefined, teacherId: teacherId || undefined });
  return successResponse(created, "Subject created", { status: 201 });
});
