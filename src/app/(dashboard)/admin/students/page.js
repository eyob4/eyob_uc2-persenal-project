"use client";

import { useEffect, useState } from "react";
import { apiJsonAll } from "@/app/lib/api";
import { initial, pluralize } from "@/app/lib/display";
import { useAdminResource } from "@/hooks/useAdminResource";
import { useFormFields } from "@/hooks/useFormFields";
import AccountForm from "@/components/shared/AccountForm";
import Alert from "@/components/ui/Alert";
import FormCard, { FormActions, NewButton } from "@/components/ui/FormCard";
import PageHeader from "@/components/ui/PageHeader";
import RowActions, { RowAvatar } from "@/components/ui/RowActions";
import Spinner from "@/components/ui/Spinner";
import TableWrap from "@/components/ui/TableWrap";

const EMPTY_EDIT = { rollNumber: "", classId: "", parentId: "", dateOfBirth: "", gender: "", address: "", admissionDate: "" };

export default function AdminStudentsPage() {
  const { items: students, loading, saving, msg, mode, editId, createAccount, updateProfile, remove, toggleNew, startEdit, cancel } =
    useAdminResource({ listPath: "/api/students", label: "Student" });
  const { values: editForm, setValues: setEditForm, set: setEdit } = useFormFields(EMPTY_EDIT);
  const [classes, setClasses] = useState([]);
  const [parents, setParents] = useState([]);

  useEffect(() => {
    apiJsonAll(["/api/classes", "/api/parents"]).then(([classList, parentList]) => {
      if (classList.ok) setClasses(classList.data);
      if (parentList.ok) setParents(parentList.data);
    });
  }, []);

  function beginEdit(s) {
    setEditForm({
      rollNumber: s.rollNumber || "",
      classId: s.classId?._id || "",
      parentId: s.parentId?._id || "",
      dateOfBirth: s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : "",
      gender: s.gender || "",
      address: s.address || "",
      admissionDate: s.admissionDate ? s.admissionDate.slice(0, 10) : "",
    });
    startEdit(s._id);
  }

  function handleEdit(e) {
    e.preventDefault();
    updateProfile(editId, editForm);
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 900 }}>
      <PageHeader
        title="Students"
        subtitle={`${pluralize(students.length, "student")} enrolled`}
        action={<NewButton open={mode === "new"} onClick={toggleNew} label="New Student" />}
      />

      {mode === "new" && (
        <FormCard title="Create Student Account">
          <AccountForm
            onSubmit={(form) => createAccount("student", form)}
            saving={saving}
            submitLabel="Create Student"
            namePlaceholder="Jane Smith"
            emailPlaceholder="jane@school.com"
          />
        </FormCard>
      )}

      {mode === "edit" && (
        <FormCard title="Edit Student Profile">
          <form onSubmit={handleEdit} className="form-grid form-grid-2">
            <div>
              <label className="form-label">Roll Number</label>
              <input value={editForm.rollNumber} onChange={setEdit("rollNumber")} placeholder="e.g. 2026-014" className="input" />
            </div>
            <div>
              <label className="form-label">Class</label>
              <select value={editForm.classId} onChange={setEdit("classId")} className="input">
                <option value="">— None —</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Parent</label>
              <select value={editForm.parentId} onChange={setEdit("parentId")} className="input">
                <option value="">— None —</option>
                {parents.map((p) => <option key={p._id} value={p._id}>{p.userId?.name || p._id}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Date of Birth</label>
              <input type="date" value={editForm.dateOfBirth} onChange={setEdit("dateOfBirth")} className="input" />
            </div>
            <div>
              <label className="form-label">Gender</label>
              <select value={editForm.gender} onChange={setEdit("gender")} className="input">
                <option value="">— None —</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="form-label">Address</label>
              <input value={editForm.address} onChange={setEdit("address")} className="input" />
            </div>
            <div>
              <label className="form-label">Admission Date</label>
              <input type="date" value={editForm.admissionDate} onChange={setEdit("admissionDate")} className="input" />
            </div>
            <FormActions saving={saving} submitLabel="Update" onCancel={cancel} />
          </form>
        </FormCard>
      )}

      <Alert message={msg} style={{ marginBottom: 16 }} />

      <TableWrap>
        <table>
          <thead>
            <tr><th>Name</th><th>Roll #</th><th>Class</th><th>Parent</th><th></th></tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id}>
                <td style={{ fontWeight: 500 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <RowAvatar initial={initial(s.userId?.name)} background="rgba(16,185,129,0.15)" color="#10b981" />
                    {s.userId?.name || "—"}
                  </div>
                </td>
                <td className="td-muted">{s.rollNumber || "—"}</td>
                <td>{s.classId ? <span className="badge badge-blue">{s.classId.name}</span> : "—"}</td>
                <td className="td-muted">{s.parentId?.userId?.name || "—"}</td>
                <td><RowActions onEdit={() => beginEdit(s)} onDelete={() => remove(s._id)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
