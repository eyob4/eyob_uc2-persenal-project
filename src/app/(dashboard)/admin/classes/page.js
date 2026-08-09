"use client";

import { useAdminResource } from "@/hooks/useAdminResource";
import { useFormFields } from "@/hooks/useFormFields";
import Alert from "@/components/ui/Alert";
import FormCard, { FormActions, NewButton } from "@/components/ui/FormCard";
import PageHeader from "@/components/ui/PageHeader";
import RowActions from "@/components/ui/RowActions";
import Spinner from "@/components/ui/Spinner";
import TableWrap from "@/components/ui/TableWrap";

export default function AdminClassesPage() {
  const { items: classes, loading, saving, msg, mode, create, remove, toggleNew } =
    useAdminResource({ listPath: "/api/classes", label: "Class" });
  const { values: form, set, reset } = useFormFields({ name: "" });

  async function handleSubmit(e) {
    e.preventDefault();
    const created = await create(form, `Class "${form.name}" created.`);
    if (created) reset();
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 760 }}>
      <PageHeader
        title="Classes"
        subtitle={`${classes.length} class${classes.length !== 1 ? "es" : ""}`}
        action={<NewButton open={mode === "new"} onClick={() => { reset(); toggleNew(); }} label="New Class" />}
      />

      {mode === "new" && (
        <FormCard title="Create New Class">
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="form-label">Name</label>
              <input value={form.name} onChange={set("name")} placeholder="e.g. Grade 10-A" required className="input" />
            </div>
            <FormActions saving={saving} submitLabel="Create Class" />
          </form>
        </FormCard>
      )}

      <Alert message={msg} style={{ marginBottom: 16 }} />

      <TableWrap>
        <table>
          <thead><tr><th>Name</th><th>Class Teacher</th><th></th></tr></thead>
          <tbody>
            {classes.map((c) => (
              <tr key={c._id}>
                <td style={{ fontWeight: 500 }}>{c.name}</td>
                <td className="td-muted">{c.classTeacherId ? "Assigned" : "—"}</td>
                <td><RowActions onDelete={() => remove(c._id, { confirmText: "Delete this class?", successText: "Class deleted." })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
