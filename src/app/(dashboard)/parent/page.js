"use client";

import { useEffect, useState } from "react";
import { apiJson, apiJsonAll } from "@/app/lib/api";
import { attendanceSummary } from "@/app/lib/display";
import AttendanceTable from "@/components/shared/AttendanceTable";
import GradesTable from "@/components/shared/GradesTable";
import PersonPickerGrid from "@/components/shared/PersonPickerGrid";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";

export default function ParentDashboard() {
  const [children, setChildren]       = useState([]);
  const [selected, setSelected]       = useState(null);
  const [tab, setTab]                 = useState("grades");
  const [grades, setGrades]           = useState([]);
  const [attendance, setAttendance]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [detailLoading, setDetail]    = useState(false);

  useEffect(() => {
    apiJson("/api/parents").then(({ ok, data }) => {
      if (ok) setChildren(data?.children || []);
      setLoading(false);
    });
  }, []);

  async function selectChild(child) {
    setSelected(child); setDetail(true);
    const [gradeList, attendanceList] = await apiJsonAll([
      `/api/grades?studentId=${child._id}`,
      `/api/attendance?studentId=${child._id}`,
    ]);
    if (gradeList.ok) setGrades(gradeList.data);
    if (attendanceList.ok) setAttendance(attendanceList.data);
    setDetail(false);
  }

  const summary = attendanceSummary(attendance);

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 860 }}>
      <PageHeader title="Parent Dashboard" subtitle="Monitor your children's academic progress" />

      {children.length === 0 ? (
        <div className="card"><p style={{ color: "var(--text-2)", fontSize: 13 }}>No children linked to your account. Contact the admin.</p></div>
      ) : (
        <PersonPickerGrid
          people={children}
          selectedId={selected?._id}
          onSelect={selectChild}
          avatarBackground="rgba(245,158,11,0.15)"
          avatarColor="#f59e0b"
        />
      )}

      {selected && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <p style={{ fontWeight: 600, color: "var(--text)" }}>{selected.userId?.name}</p>
              <p style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>{selected.classId?.name || "No class"}</p>
            </div>
            <div className="tabs">
              {["grades","attendance"].map((t) => (
                <button key={t} onClick={() => setTab(t)} className={`tab ${tab === t ? "active" : ""}`}>{t}</button>
              ))}
            </div>
          </div>

          {detailLoading && <Spinner />}

          {!detailLoading && tab === "attendance" && attendance.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 16 }}>
              {[["Present", summary.present, "badge-green"], ["Absent", summary.absent, "badge-red"], ["Late", summary.late, "badge-yellow"]].map(([l, n, cls]) => (
                <div key={l} className="stat-card" style={{ textAlign: "center", padding: "14px" }}>
                  <div className="stat-value" style={{ fontSize: 22 }}>{n}</div>
                  <span className={`badge ${cls}`} style={{ marginTop: 6 }}>{l}</span>
                </div>
              ))}
            </div>
          )}

          {!detailLoading && tab === "grades" && <GradesTable grades={grades} emptyText="No grades yet." />}

          {!detailLoading && tab === "attendance" && <AttendanceTable records={attendance} />}
        </div>
      )}
    </div>
  );
}
