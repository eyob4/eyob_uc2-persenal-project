import { withAuth, withStudentDetails, deleteById } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Student from "@/models/Student";
import Parent from "@/models/Parent";

export const PUT = withAuth(["admin"], async ({ params, body }) => {
  const { id } = params;
  const { rollNumber, classId, parentId, dateOfBirth, gender, address, admissionDate } = body;

  const existing = await Student.findById(id);
  if (!existing) {
    return errorResponse("Student not found", 404);
  }

  const oldParentId = existing.parentId?.toString();
  const newParentId = parentId || undefined;

  if (oldParentId !== newParentId) {
    if (oldParentId) {
      await Parent.findByIdAndUpdate(oldParentId, { $pull: { children: id } });
    }
    if (newParentId) {
      await Parent.findByIdAndUpdate(newParentId, { $addToSet: { children: id } });
    }
  }

  const updated = await withStudentDetails(
    Student.findByIdAndUpdate(
      id,
      {
        rollNumber,
        classId: classId || undefined,
        parentId: newParentId,
        dateOfBirth: dateOfBirth || undefined,
        gender: gender || undefined,
        address,
        admissionDate: admissionDate || undefined,
      },
      { new: true }
    )
  );

  return successResponse(updated, "Student updated");
});

export const DELETE = withAuth(["admin"], ({ params }) => deleteById(Student, params.id, { label: "Student" }));
