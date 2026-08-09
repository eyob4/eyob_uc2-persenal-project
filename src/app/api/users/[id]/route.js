import { withAuth, updateById } from "@/lib/route";
import User from "@/models/User";

export const PUT = withAuth(["admin"], async ({ params, body }) => {
  const { name, isActive } = body;
  return updateById(User, params.id, { name, isActive }, { label: "User", select: "-password" });
});

export const DELETE = withAuth(["admin"], ({ params }) =>
  updateById(User, params.id, { isActive: false }, { label: "User", select: "-password", message: "User deactivated" })
);
