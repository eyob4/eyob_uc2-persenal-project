"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/app/lib/api";
import { attendanceSummary } from "@/app/lib/display";
import AttendanceForm from "@/components/shared/AttendanceForm";
import AttendanceTable from "@/components/shared/AttendanceTable";
import EntityList, { DetailPlaceholder, studentItem } from "@/components/shared/EntityList";
import Alert from "@/components/ui/Alert";
import PageHeader, { SectionLabel } from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";

export default function TeacherAttendancePage() {
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [records, setRecords]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [msg, setMsg]           = useState(null);
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    apiJson("/api/students").then(({ ok, data }) => {
      if (ok) setStudents(data);
      setLoading(false);
    });
  }, []);

  async function selectStudent({ student }) {
    setSelected(student); setMsg(null); setRecordsLoading(true);
    const { ok, data } = await apiJson(`/api/attendance?studentId=${student._id}`);
    if (ok) setRecords(data);
    setRecordsLoading(false);
  }

  async function handleSubmit(form) {
    setSaving(true); setMsg(null);
    const { ok, data, message } = await apiJson("/api/attendance", {
      method: "POST",
      body: JSON.stringify({ studentId: selected._id, classId: selected.classId?._id, ...form }),
    });
    setSaving(false);
    if (ok) {
      setRecords((prev) => [data, ...prev]);
      setMsg({ ok: true, text: "Attendance recorded." });
    } else {
      setMsg({ ok: false, text: message || "Failed to record attendance." });
    }
    return ok;
  }

  const summary = attendanceSummary(records);
  const sorted  = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 900 }}>
      <PageHeader title="Attendance" subtitle="Mark and review student attendance" />

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 20, alignItems: "start" }}>
        <EntityList label="Students" items={students.map(studentItem)} selectedId={selected?._id} onSelect={selectStudent} />

        {selected ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
              {[["Present", summary.present, "var(--green)"], ["Absent", summary.absent, "var(--red)"], ["Late", summary.late, "var(--yellow)"]].map(([l, n, c]) => (
                <div key={l} className="stat-card" style={{ textAlign: "center" }}>
                  <div className="stat-value" style={{ color: c }}>{n}</div>
                  <div className="stat-label">{l}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <p style={{ fontWeight: 600, fontSize: 14, color: "var(--text)", marginBottom: 14 }}>Mark Attendance — {selected.userId?.name}</p>
              <Alert message={msg} style={{ marginBottom: 12 }} />
              <AttendanceForm onSubmit={handleSubmit} saving={saving} />
            </div>

            <div>
              <SectionLabel style={{ marginBottom: 10 }}>Attendance History</SectionLabel>
              <AttendanceTable records={sorted} loading={recordsLoading} emptyText="No records yet." />
            </div>
          </div>
        ) : (
          <DetailPlaceholder>← Select a student to manage attendance</DetailPlaceholder>
        )}
      </div>
    </div>
  );
}
