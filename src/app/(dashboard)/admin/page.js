"use client";

import { useEffect, useState } from "react";
import { apiJson, apiJsonAll } from "@/app/lib/api";
import { ROLES, ROLE_COLOR } from "@/app/lib/display";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import TableWrap from "@/components/ui/TableWrap";

export default function AdminDashboard() {
  const [users, setUsers]       = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");

  useEffect(() => {
    apiJsonAll(["/api/users", "/api/students"]).then(([userList, studentList]) => {
      if (userList.ok) setUsers(userList.data); else setError("Failed to load data");
      if (studentList.ok) setStudents(studentList.data);
      setLoading(false);
    });
  }, []);

  async function deleteStudent(id) {
    if (!confirm("Delete this student?")) return;
    const { ok } = await apiJson(`/api/students/${id}`, { method: "DELETE" });
    if (ok) setStudents((s) => s.filter((x) => x._id !== id));
  }

  const counts = users.reduce((a, u) => { a[u.role] = (a[u.role] || 0) + 1; return a; }, {});

  if (loading) return <Spinner />;
  if (error)   return <div className="alert alert-error">{error}</div>;

  return (
    <div style={{ maxWidth: 900 }}>
      <PageHeader title="Admin Dashboard" subtitle="System overview and user management" />

      <div className="stat-grid">
        {ROLES.map((r) => (
          <div key={r} className="stat-card">
            <div className="stat-value" style={{ color: ROLE_COLOR[r] }}>{counts[r] || 0}</div>
            <div className="stat-label">{r}s</div>
          </div>
        ))}
      </div>

      <div className="section">
        <p className="section-title">All Users</p>
        <TableWrap>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td className="td-muted">{u.email}</td>
                  <td>
                    <span className="badge" style={{ background: ROLE_COLOR[u.role] + "20", color: ROLE_COLOR[u.role] }}>{u.role}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </div>

      <div className="section">
        <p className="section-title">Students</p>
        <TableWrap>
          <table>
            <thead><tr><th>Name</th><th>Grade</th><th>Parent</th><th></th></tr></thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td style={{ fontWeight: 500 }}>{s.userId?.name || "—"}</td>
                  <td>{s.classId ? <span className="badge badge-blue">{s.classId.name}</span> : "—"}</td>
                  <td className="td-muted">{s.parentId?.userId?.name || "—"}</td>
                  <td><button onClick={() => deleteStudent(s._id)} className="btn btn-danger" style={{ padding: "4px 10px", fontSize: 12 }}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </div>
    </div>
  );
}
