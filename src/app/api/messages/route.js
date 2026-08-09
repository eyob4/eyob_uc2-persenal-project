import { withAuth } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Message from "@/models/Message";

export const GET = withAuth([], async ({ request, user }) => {
  const withUserId = request.nextUrl.searchParams.get("with");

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
});

export const POST = withAuth([], async ({ user, body }) => {
  const { receiverId, content } = body;
  if (!receiverId || !content) {
    return errorResponse("receiverId and content are required", 400);
  }

  const created = await Message.create({ senderId: user._id, receiverId, content });
  await created.populate("senderId", "name role");
  await created.populate("receiverId", "name role");

  return successResponse(created, "Message sent", { status: 201 });
});
