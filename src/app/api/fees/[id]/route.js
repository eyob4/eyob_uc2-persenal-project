import { connectToDatabase } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/auth";
import { requireRole } from "@/lib/permissions";
import { successResponse, errorResponse } from "@/lib/utils";
import Fee from "@/models/Fee";
import { withErrorHandling, parseJsonBody } from "@/lib/apiHandler";

async function putHandler(request, { params }) {
  const user = await getAuthUser(request);
  const denied = requireRole(user, ["admin"]);
  if (denied) return denied;

  const { id } = await params;
  const body = await parseJsonBody(request);
  const { amount, dueDate, status, paymentDate, receiptNo } = body;

  await connectToDatabase();
  const updated = await Fee.findByIdAndUpdate(
    id,
    { amount, dueDate, status, paymentDate, receiptNo },
    { new: true, runValidators: true }
  );
  if (!updated) {
    return errorResponse("Fee not found", 404);
  }
  return successResponse(updated, "Fee updated");
}

async function deleteHandler(request, { params }) {
  const user = await getAuthUser(request);
  const denied = requireRole(user, ["admin"]);
  if (denied) return denied;

  const { id } = await params;
  await connectToDatabase();
  const deleted = await Fee.findByIdAndDelete(id);
  if (!deleted) {
    return errorResponse("Fee not found", 404);
  }
  return successResponse(null, "Fee removed");
}

export const PUT = withErrorHandling(putHandler, "api/fees/[id]");
export const DELETE = withErrorHandling(deleteHandler, "api/fees/[id]");
