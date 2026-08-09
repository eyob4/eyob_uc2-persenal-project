"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/app/lib/api";
import { useAdminResource } from "@/hooks/useAdminResource";
import { useFormFields } from "@/hooks/useFormFields";
import Alert from "@/components/ui/Alert";
import FormCard, { FormActions, NewButton } from "@/components/ui/FormCard";
import PageHeader from "@/components/ui/PageHeader";
import RowActions from "@/components/ui/RowActions";
import Spinner from "@/components/ui/Spinner";
import TableWrap from "@/components/ui/TableWrap";

const EMPTY = { name: "", code: "", classId: "" };

export default function AdminSubjectsPage() {
  const { items: subjects, loading, saving, msg, mode, create, remove, toggleNew } =
    useAdminResource({ listPath: "/api/subjects", label: "Subject" });
  const { values: form, set, reset } = useFormFields(EMPTY);
  const [classes, setClasses] = useState([]);

  useEffect(() => {
    apiJson("/api/classes").then(({ ok, data }) => {
      if (ok) setClasses(data);
    });
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const created = await create({ ...form, classId: form.classId || undefined }, `Subject "${form.name}" created.`);
    if (created) reset();
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 760 }}>
      <PageHeader
        title="Subjects"
        subtitle={`${subjects.length} subject${subjects.length !== 1 ? "s" : ""}`}
        action={<NewButton open={mode === "new"} onClick={() => { reset(); toggleNew(); }} label="New Subject" />}
      />

      {mode === "new" && (
        <FormCard title="Create New Subject">
          <form onSubmit={handleSubmit} className="form-grid form-grid-2">
            <div>
              <label className="form-label">Name</label>
              <input value={form.name} onChange={set("name")} placeholder="e.g. Mathematics" required className="input" />
            </div>
            <div>
              <label className="form-label">Code</label>
              <input value={form.code} onChange={set("code")} placeholder="e.g. MATH101" required className="input" />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Class (optional)</label>
              <select value={form.classId} onChange={set("classId")} className="input">
                <option value="">— None —</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <FormActions saving={saving} submitLabel="Create Subject" />
          </form>
        </FormCard>
      )}

      <Alert message={msg} style={{ marginBottom: 16 }} />

      <TableWrap>
        <table>
          <thead><tr><th>Name</th><th>Code</th><th>Class</th><th></th></tr></thead>
          <tbody>
            {subjects.map((s) => (
              <tr key={s._id}>
                <td style={{ fontWeight: 500 }}>{s.name}</td>
                <td className="td-muted">{s.code}</td>
                <td className="td-muted">{s.classId?.name || "—"}</td>
                <td><RowActions onDelete={() => remove(s._id, { confirmText: "Delete this subject?", successText: "Subject deleted." })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
