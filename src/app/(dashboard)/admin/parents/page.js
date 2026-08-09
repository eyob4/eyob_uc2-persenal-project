"use client";

import { pluralize } from "@/app/lib/display";
import { useAdminResource } from "@/hooks/useAdminResource";
import { useFormFields } from "@/hooks/useFormFields";
import AccountForm from "@/components/shared/AccountForm";
import Alert from "@/components/ui/Alert";
import FormCard, { FormActions, NewButton } from "@/components/ui/FormCard";
import PageHeader from "@/components/ui/PageHeader";
import RowActions from "@/components/ui/RowActions";
import Spinner from "@/components/ui/Spinner";
import TableWrap from "@/components/ui/TableWrap";

export default function AdminParentsPage() {
  const { items: parents, loading, saving, msg, mode, editId, createAccount, updateProfile, remove, toggleNew, startEdit, cancel } =
    useAdminResource({ listPath: "/api/parents", label: "Parent" });
  const { values: editForm, setValues: setEditForm, set: setEdit } = useFormFields({ phone: "", occupation: "" });

  function beginEdit(p) {
    setEditForm({ phone: p.phone || "", occupation: p.occupation || "" });
    startEdit(p._id);
  }

  function handleEdit(e) {
    e.preventDefault();
    updateProfile(editId, editForm);
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 860 }}>
      <PageHeader
        title="Parents"
        subtitle={`${pluralize(parents.length, "parent")} registered`}
        action={<NewButton open={mode === "new"} onClick={toggleNew} label="New Parent" />}
      />

      {mode === "new" && (
        <FormCard title="Create Parent Account">
          <AccountForm
            onSubmit={(form) => createAccount("parent", form)}
            saving={saving}
            submitLabel="Create Parent"
            namePlaceholder="Alex Rivera"
            emailPlaceholder="alex@example.com"
          />
        </FormCard>
      )}

      {mode === "edit" && (
        <FormCard title="Edit Parent Profile">
          <form onSubmit={handleEdit} className="form-grid form-grid-2">
            <div><label className="form-label">Phone</label><input value={editForm.phone} onChange={setEdit("phone")} placeholder="e.g. 555-0100" className="input" /></div>
            <div><label className="form-label">Occupation</label><input value={editForm.occupation} onChange={setEdit("occupation")} placeholder="e.g. Engineer" className="input" /></div>
            <FormActions saving={saving} submitLabel="Update" onCancel={cancel} />
          </form>
        </FormCard>
      )}

      <Alert message={msg} style={{ marginBottom: 16 }} />

      <TableWrap>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Occupation</th><th>Children</th><th></th></tr></thead>
          <tbody>
            {parents.map((p) => (
              <tr key={p._id}>
                <td style={{ fontWeight: 500 }}>{p.userId?.name || "—"}</td>
                <td className="td-muted">{p.userId?.email || "—"}</td>
                <td className="td-muted">{p.phone || "—"}</td>
                <td className="td-muted">{p.occupation || "—"}</td>
                <td className="td-muted">{p.children?.length || 0}</td>
                <td><RowActions onEdit={() => beginEdit(p)} onDelete={() => remove(p._id)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
