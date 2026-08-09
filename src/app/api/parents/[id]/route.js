import { withAuth, updateById, deleteById } from "@/lib/route";
import Parent from "@/models/Parent";

export const PUT = withAuth(["admin"], async ({ params, body }) => {
  const { phone, occupation, children } = body;
  return updateById(
    Parent,
    params.id,
    { phone, occupation, children },
    { label: "Parent", populate: [["userId", "name email"], ["children"]] }
  );
});

export const DELETE = withAuth(["admin"], ({ params }) => deleteById(Parent, params.id, { label: "Parent" }));
