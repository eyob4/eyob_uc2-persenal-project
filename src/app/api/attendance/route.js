import { withAuth, resolveStudentScope, STUDENT_WITH_USER } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Attendance from "@/models/Attendance";
import Teacher from "@/models/Teacher";

export const GET = withAuth([], async ({ request, user }) => {
  const studentId = request.nextUrl.searchParams.get("studentId");

  const scope = await resolveStudentScope(user, studentId, { parentRequiresStudentId: true });
  if (scope.error) return scope.error;

  let query = Attendance.find(scope.query);
  if (scope.includeStudentDetails) {
    query = query.populate(STUDENT_WITH_USER);
  }

  return successResponse(await query.sort({ date: -1 }));
});

export const POST = withAuth(["teacher", "admin"], async ({ user, body }) => {
  const { studentId, classId, date, status } = body;
  if (!studentId || !date) {
    return errorResponse("studentId and date are required", 400);
  }

  let markedBy;
  if (user.role === "teacher") {
    const teacher = await Teacher.findOne({ userId: user._id });
    markedBy = teacher?._id;
  }

  const created = await Attendance.create({ studentId, classId: classId || undefined, date, status, markedBy });
  return successResponse(created, "Attendance recorded", { status: 201 });
});
