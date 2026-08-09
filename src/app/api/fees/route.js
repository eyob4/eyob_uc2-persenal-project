import { withAuth, resolveStudentScope, STUDENT_WITH_USER } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Fee from "@/models/Fee";

export const GET = withAuth([], async ({ request, user }) => {
  const studentId = request.nextUrl.searchParams.get("studentId");

  const scope = await resolveStudentScope(user, studentId);
  if (scope.error) return scope.error;

  let query = Fee.find(scope.query);
  if (scope.includeStudentDetails) {
    query = query.populate(STUDENT_WITH_USER);
  }

  return successResponse(await query.sort({ dueDate: -1 }));
});

export const POST = withAuth(["admin"], async ({ body }) => {
  const { studentId, amount, dueDate, status, paymentDate, receiptNo } = body;
  if (!studentId || amount == null || !dueDate) {
    return errorResponse("studentId, amount, and dueDate are required", 400);
  }

  const created = await Fee.create({ studentId, amount, dueDate, status, paymentDate, receiptNo });
  return successResponse(created, "Fee created", { status: 201 });
});
