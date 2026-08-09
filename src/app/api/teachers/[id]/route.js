import { withAuth, updateById, deleteById } from "@/lib/route";
import Teacher from "@/models/Teacher";

export const PUT = withAuth(["admin"], async ({ params, body }) => {
  const { qualification, joiningDate } = body;
  return updateById(
    Teacher,
    params.id,
    { qualification, joiningDate: joiningDate || undefined },
    { label: "Teacher", populate: [["userId", "name email"]] }
  );
});

export const DELETE = withAuth(["admin"], ({ params }) => deleteById(Teacher, params.id, { label: "Teacher" }));
