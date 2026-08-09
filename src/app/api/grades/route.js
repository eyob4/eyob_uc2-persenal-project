import { withAuth, resolveStudentScope, STUDENT_WITH_USER } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Grade from "@/models/Grade";

export const GET = withAuth([], async ({ request, user }) => {
  const studentId = request.nextUrl.searchParams.get("studentId");

  const scope = await resolveStudentScope(user, studentId, { parentRequiresStudentId: true });
  if (scope.error) return scope.error;

  let query = Grade.find(scope.query).populate("subjectId");
  if (scope.includeStudentDetails) {
    query = query.populate(STUDENT_WITH_USER);
  }

  return successResponse(await query);
});

export const POST = withAuth(["teacher", "admin"], async ({ body }) => {
  const { studentId, subjectId, examType, marksObtained, totalMarks, term, remarks } = body;
  if (!studentId || !subjectId || marksObtained == null || totalMarks == null) {
    return errorResponse("studentId, subjectId, marksObtained, and totalMarks are required", 400);
  }

  const created = await Grade.create({ studentId, subjectId, examType, marksObtained, totalMarks, term, remarks });
  await created.populate("subjectId");

  return successResponse(created, "Grade recorded", { status: 201 });
});
