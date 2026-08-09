import { getAuthUser } from "@/lib/auth";
import { publicUser } from "@/lib/profiles";
import { successResponse, errorResponse } from "@/lib/utils";

export async function GET(request) {
  const user = await getAuthUser(request);
  if (!user) {
    return errorResponse("Unauthorized", 401);
  }
  return successResponse({ ...publicUser(user), avatar: user.avatar });
}
