import { withAuth } from "@/lib/route";
import { successResponse } from "@/lib/utils";
import Teacher from "@/models/Teacher";

export const GET = withAuth([], async () => {
  const teachers = await Teacher.find()
    .populate("userId", "name email")
    .populate("subjects")
    .populate("classesAssigned");

  return successResponse(teachers);
});
