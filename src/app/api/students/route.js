import { withAuth, withStudentDetails } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Student from "@/models/Student";

export const GET = withAuth(["admin", "teacher", "student"], async ({ user }) => {
  if (user.role === "student") {
    const own = await withStudentDetails(Student.findOne({ userId: user._id }));
    return successResponse(own ? [own] : []);
  }

  return successResponse(await withStudentDetails(Student.find()));
});

export const POST = withAuth(["admin"], async ({ body }) => {
  const { userId, rollNumber, classId, parentId, dateOfBirth, gender, address, admissionDate } = body;
  if (!userId) {
    return errorResponse("userId is required", 400);
  }

  const existing = await Student.findOne({ userId });
  if (existing) {
    return errorResponse("This user already has a student profile", 400);
  }

  const created = await Student.create({
    userId,
    rollNumber,
    classId: classId || undefined,
    parentId: parentId || undefined,
    dateOfBirth: dateOfBirth || undefined,
    gender: gender || undefined,
    address,
    admissionDate: admissionDate || undefined,
  });

  return successResponse(created, "Student profile created", { status: 201 });
});
