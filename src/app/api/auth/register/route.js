import { connectToDatabase } from "@/lib/mongodb";
import { successResponse, errorResponse, parseBody } from "@/lib/utils";
import { createUserWithProfile, publicUser } from "@/lib/profiles";

export async function POST(request) {
  const { name, email, password, role = "student" } = await parseBody(request);

  if (!name || !email || !password) {
    return errorResponse("Missing required fields", 400);
  }

  await connectToDatabase();

  const { error, user } = await createUserWithProfile({ name, email, password, role });
  if (error) return error;

  return successResponse({ user: publicUser(user) }, "User registered", { status: 201 });
}
