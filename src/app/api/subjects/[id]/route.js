import { withAuth, updateById, deleteById } from "@/lib/route";
import Subject from "@/models/Subject";

export const PUT = withAuth(["admin"], ({ params, body }) => updateById(Subject, params.id, body, { label: "Subject" }));

export const DELETE = withAuth(["admin"], ({ params }) => deleteById(Subject, params.id, { label: "Subject" }));
