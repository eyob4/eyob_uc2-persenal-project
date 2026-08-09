"use client";

import { formatDate, pluralize } from "@/app/lib/display";
import { useAdminResource } from "@/hooks/useAdminResource";
import { useFormFields } from "@/hooks/useFormFields";
import AccountForm from "@/components/shared/AccountForm";
import Alert from "@/components/ui/Alert";
import FormCard, { FormActions, NewButton } from "@/components/ui/FormCard";
import PageHeader from "@/components/ui/PageHeader";
import RowActions from "@/components/ui/RowActions";
import Spinner from "@/components/ui/Spinner";
import TableWrap from "@/components/ui/TableWrap";

export default function AdminTeachersPage() {
  const { items: teachers, loading, saving, msg, mode, editId, createAccount, updateProfile, remove, toggleNew, startEdit, cancel } =
    useAdminResource({ listPath: "/api/teachers", label: "Teacher" });
  const { values: editForm, setValues: setEditForm, set: setEdit } = useFormFields({ qualification: "", joiningDate: "" });

  function beginEdit(t) {
    setEditForm({
      qualification: t.qualification || "",
      joiningDate: t.joiningDate ? t.joiningDate.slice(0, 10) : "",
    });
    startEdit(t._id);
  }

  function handleEdit(e) {
    e.preventDefault();
    updateProfile(editId, editForm);
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 860 }}>
      <PageHeader
        title="Teachers"
        subtitle={`${pluralize(teachers.length, "teacher")} on staff`}
        action={<NewButton open={mode === "new"} onClick={toggleNew} label="New Teacher" />}
      />

      {mode === "new" && (
        <FormCard title="Create Teacher Account">
          <AccountForm
            onSubmit={(form) => createAccount("teacher", form)}
            saving={saving}
            submitLabel="Create Teacher"
            namePlaceholder="Jordan Lee"
            emailPlaceholder="jordan@school.com"
          />
        </FormCard>
      )}

      {mode === "edit" && (
        <FormCard title="Edit Teacher Profile">
          <form onSubmit={handleEdit} className="form-grid form-grid-2">
            <div><label className="form-label">Qualification</label><input value={editForm.qualification} onChange={setEdit("qualification")} placeholder="e.g. M.Ed" className="input" /></div>
            <div><label className="form-label">Joining Date</label><input type="date" value={editForm.joiningDate} onChange={setEdit("joiningDate")} className="input" /></div>
            <FormActions saving={saving} submitLabel="Update" onCancel={cancel} />
          </form>
        </FormCard>
      )}

      <Alert message={msg} style={{ marginBottom: 16 }} />

      <TableWrap>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Qualification</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t._id}>
                <td style={{ fontWeight: 500 }}>{t.userId?.name || "—"}</td>
                <td className="td-muted">{t.userId?.email || "—"}</td>
                <td className="td-muted">{t.qualification || "—"}</td>
                <td className="td-muted">{t.joiningDate ? formatDate(t.joiningDate) : "—"}</td>
                <td><RowActions onEdit={() => beginEdit(t)} onDelete={() => remove(t._id)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
