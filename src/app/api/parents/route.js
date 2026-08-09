import { withAuth, CHILDREN_WITH_USER } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Parent from "@/models/Parent";

export const GET = withAuth(["admin", "parent"], async ({ user }) => {
  if (user.role === "admin") {
    const parents = await Parent.find().populate("userId", "name email").populate(CHILDREN_WITH_USER);
    return successResponse(parents);
  }

  const own = await Parent.findOne({ userId: user._id }).populate(CHILDREN_WITH_USER);
  if (!own) {
    return errorResponse("Parent profile not found", 404);
  }
  return successResponse(own);
});
