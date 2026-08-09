import { withAuth, updateById, deleteById } from "@/lib/route";
import Fee from "@/models/Fee";

export const PUT = withAuth(["admin"], async ({ params, body }) => {
  const { amount, dueDate, status, paymentDate, receiptNo } = body;
  return updateById(Fee, params.id, { amount, dueDate, status, paymentDate, receiptNo }, { label: "Fee" });
});

export const DELETE = withAuth(["admin"], ({ params }) => deleteById(Fee, params.id, { label: "Fee" }));
