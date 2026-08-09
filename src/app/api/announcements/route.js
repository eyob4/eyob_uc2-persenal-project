import { withAuth } from "@/lib/route";
import { successResponse, errorResponse } from "@/lib/utils";
import Announcement from "@/models/Announcement";

const ROLE_AUDIENCE = { teacher: "teachers", student: "students", parent: "parents" };

export const GET = withAuth([], async ({ user }) => {
  const query = user.role === "admin" ? {} : { targetRole: { $in: ["all", ROLE_AUDIENCE[user.role]] } };
  const announcements = await Announcement.find(query).populate("createdBy", "name").sort({ createdAt: -1 });
  return successResponse(announcements);
});

export const POST = withAuth(["admin"], async ({ user, body }) => {
  const { title, message, targetRole } = body;
  if (!title || !message) {
    return errorResponse("Title and message are required", 400);
  }

  const created = await Announcement.create({ title, message, targetRole: targetRole || "all", createdBy: user._id });
  await created.populate("createdBy", "name");
  return successResponse(created, "Announcement posted", { status: 201 });
});
