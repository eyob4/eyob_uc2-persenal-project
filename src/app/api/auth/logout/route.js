import { successResponse } from "@/lib/utils";
import { AUTH_COOKIE } from "@/lib/jwt";
import { withErrorHandling } from "@/lib/apiHandler";

async function postHandler() {
  const res = successResponse(null, "Logged out");
  res.cookies.set(AUTH_COOKIE, "", { httpOnly: true, maxAge: 0, path: "/" });
  return res;
}

export const POST = withErrorHandling(postHandler, "api/auth/logout");
