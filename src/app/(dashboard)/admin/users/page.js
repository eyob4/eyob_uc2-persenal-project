"use client";

import { capitalize, initial, ROLES, ROLE_COLOR } from "@/app/lib/display";
import { useAdminResource } from "@/hooks/useAdminResource";
import { useFormFields } from "@/hooks/useFormFields";
import Alert from "@/components/ui/Alert";
import FormCard, { FormActions, NewButton } from "@/components/ui/FormCard";
import PageHeader from "@/components/ui/PageHeader";
import { RowAvatar } from "@/components/ui/RowActions";
import Spinner from "@/components/ui/Spinner";
import TableWrap from "@/components/ui/TableWrap";

const EMPTY = { name: "", email: "", password: "", role: "student" };

export default function AdminUsersPage() {
  const { items: users, loading, saving, msg, mode, create, toggleNew } =
    useAdminResource({ listPath: "/api/users", label: "User" });
  const { values: form, set, reset } = useFormFields(EMPTY);

  async function handleCreate(e) {
    e.preventDefault();
    const created = await create(form, `User "${form.name}" created.`);
    if (created) reset();
  }

  const counts = users.reduce((a, u) => { a[u.role] = (a[u.role] || 0) + 1; return a; }, {});

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 860 }}>
      <PageHeader
        title="Users"
        subtitle="Manage all system accounts"
        action={<NewButton open={mode === "new"} onClick={toggleNew} label="New User" />}
      />

      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {ROLES.map((r) => (
          <div key={r} className="stat-card">
            <div className="stat-value" style={{ color: ROLE_COLOR[r] }}>{counts[r] || 0}</div>
            <div className="stat-label">{r}s</div>
          </div>
        ))}
      </div>

      {mode === "new" && (
        <FormCard title="Create New User">
          <form onSubmit={handleCreate} className="form-grid form-grid-2">
            <div>
              <label className="form-label">Full Name</label>
              <input value={form.name} onChange={set("name")} placeholder="John Doe" required className="input" />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input type="email" value={form.email} onChange={set("email")} placeholder="user@school.com" required className="input" />
            </div>
            <div>
              <label className="form-label">Password</label>
              <input type="password" value={form.password} onChange={set("password")} placeholder="••••••••" required className="input" />
            </div>
            <div>
              <label className="form-label">Role</label>
              <select value={form.role} onChange={set("role")} className="input">
                {ROLES.map((r) => <option key={r} value={r}>{capitalize(r)}</option>)}
              </select>
            </div>
            <FormActions saving={saving} submitLabel="Create User" />
          </form>
        </FormCard>
      )}

      <Alert message={msg} style={{ marginBottom: 16 }} />

      <TableWrap>
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Linked</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td style={{ fontWeight: 500 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <RowAvatar initial={initial(u.name)} background={ROLE_COLOR[u.role] + "20"} color={ROLE_COLOR[u.role]} />
                    {u.name}
                  </div>
                </td>
                <td className="td-muted">{u.email}</td>
                <td>
                  <span className="badge" style={{ background: ROLE_COLOR[u.role] + "20", color: ROLE_COLOR[u.role] }}>{u.role}</span>
                </td>
                <td className="td-muted" style={{ fontSize: 12 }}>
                  {u.student ? `Roll #${u.student.rollNumber || "—"}` : u.children?.length ? `${u.children.length} child(ren)` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
