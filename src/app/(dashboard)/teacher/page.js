"use client";

import { useEffect, useState } from "react";
import { apiJson, apiJsonAll } from "@/app/lib/api";
import AttendanceForm from "@/components/shared/AttendanceForm";
import GradeForm from "@/components/shared/GradeForm";
import PersonPickerGrid from "@/components/shared/PersonPickerGrid";
import Alert from "@/components/ui/Alert";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";

export default function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [tab, setTab]           = useState("grades");
  const [msg, setMsg]           = useState(null);

  useEffect(() => {
    apiJsonAll(["/api/students", "/api/subjects"]).then(([studentList, subjectList]) => {
      if (studentList.ok) setStudents(studentList.data);
      if (subjectList.ok) setSubjects(subjectList.data);
      setLoading(false);
    });
  }, []);

  async function submitGrade(grade) {
    const { ok } = await apiJson("/api/grades", {
      method: "POST",
      body: JSON.stringify({ ...grade, studentId: selected._id }),
    });
    setMsg(ok ? { ok: true, text: "Grade saved." } : { ok: false, text: "Failed to save grade." });
    return ok;
  }

  async function submitAttendance(att) {
    const { ok } = await apiJson("/api/attendance", {
      method: "POST",
      body: JSON.stringify({ studentId: selected._id, classId: selected.classId?._id, ...att }),
    });
    setMsg(ok ? { ok: true, text: "Attendance recorded." } : { ok: false, text: "Failed." });
    return ok;
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 860 }}>
      <PageHeader title="Teacher Dashboard" subtitle="Select a student to record grades or attendance" />

      <PersonPickerGrid
        people={students}
        selectedId={selected?._id}
        onSelect={(s) => { setSelected(s); setMsg(null); }}
        avatarBackground="rgba(99,102,241,0.15)"
        avatarColor="#818cf8"
      />

      {selected && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <p style={{ fontWeight: 600, color: "var(--text)" }}>{selected.userId?.name}</p>
              <p style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>{selected.classId?.name || "No class"}</p>
            </div>
            <div className="tabs">
              {["grades","attendance"].map((t) => (
                <button key={t} onClick={() => { setTab(t); setMsg(null); }} className={`tab ${tab === t ? "active" : ""}`}>{t}</button>
              ))}
            </div>
          </div>

          <Alert message={msg} style={{ marginBottom: 14 }} />

          {tab === "grades" && <GradeForm subjects={subjects} onSubmit={submitGrade} fullWidthSubmit />}

          {tab === "attendance" && <AttendanceForm onSubmit={submitAttendance} fullWidthSubmit />}
        </div>
      )}
    </div>
  );
}
