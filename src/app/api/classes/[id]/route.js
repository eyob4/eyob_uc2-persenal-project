import { withAuth, updateById, deleteById } from "@/lib/route";
import Class from "@/models/Class";

export const PUT = withAuth(["admin"], ({ params, body }) => updateById(Class, params.id, body, { label: "Class" }));

export const DELETE = withAuth(["admin"], ({ params }) => deleteById(Class, params.id, { label: "Class" }));
