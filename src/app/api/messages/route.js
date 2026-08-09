import { connectToDatabase } from "@/lib/mongodb";
import { getAuthUser } from "@/lib/auth";
import { requireRole } from "@/lib/permissions";
import { successResponse, errorResponse } from "@/lib/utils";
import { asObjectId, asString } from "@/lib/validation";
import Message from "@/models/Message";
import User from "@/models/User";

export async function GET(request) {
  const user = await getAuthUser(request);
  const denied = requireRole(user, []);
  if (denied) return denied;

  const rawWith = request.nextUrl.searchParams.get("with");
  const withUserId = asObjectId(rawWith);
  if (rawWith && !withUserId) {
    return errorResponse("Invalid user id", 400);
  }

  await connectToDatabase();

  const query = withUserId
    ? {
        $or: [
          { senderId: user._id, receiverId: withUserId },
          { senderId: withUserId, receiverId: user._id },
        ],
      }
    : { $or: [{ senderId: user._id }, { receiverId: user._id }] };

  if (withUserId) {
    await Message.updateMany({ senderId: withUserId, receiverId: user._id, read: false }, { read: true });
  }

  const messages = await Message.find(query)
    .populate("senderId", "name role")
    .populate("receiverId", "name role")
    .sort({ createdAt: 1 });

  return successResponse(messages);
}

export async function POST(request) {
  const user = await getAuthUser(request);
  const denied = requireRole(user, []);
  if (denied) return denied;

  const body = await request.json().catch(() => ({}));
  const receiverId = asObjectId(body.receiverId);
  const content = asString(body.content);
  if (!receiverId || !content) {
    return errorResponse("receiverId and content are required", 400);
  }

  await connectToDatabase();

  const receiver = await User.findById(receiverId).select("_id isActive");
  if (!receiver || receiver.isActive === false) {
    return errorResponse("Recipient not found", 404);
  }

  const created = await Message.create({ senderId: user._id, receiverId, content });
  await created.populate("senderId", "name role");
  await created.populate("receiverId", "name role");

  return successResponse(created, "Message sent", { status: 201 });
}
