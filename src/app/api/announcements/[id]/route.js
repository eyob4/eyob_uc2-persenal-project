import { withAuth, deleteById } from "@/lib/route";
import Announcement from "@/models/Announcement";

export const DELETE = withAuth(["admin"], ({ params }) => deleteById(Announcement, params.id, { label: "Announcement" }));
