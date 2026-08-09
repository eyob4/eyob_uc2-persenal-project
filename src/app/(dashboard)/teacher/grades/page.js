"use client";

import { useEffect, useState } from "react";
import { apiJson, apiJsonAll } from "@/app/lib/api";
import EntityList, { DetailPlaceholder, studentItem } from "@/components/shared/EntityList";
import GradeForm from "@/components/shared/GradeForm";
import GradesTable from "@/components/shared/GradesTable";
import Alert from "@/components/ui/Alert";
import PageHeader, { SectionLabel } from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";

export default function TeacherGradesPage() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selected, setSelected] = useState(null);
  const [grades, setGrades]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [gradesLoading, setGradesLoading] = useState(false);
  const [msg, setMsg]           = useState(null);
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    apiJsonAll(["/api/students", "/api/subjects"]).then(([studentList, subjectList]) => {
      if (studentList.ok) setStudents(studentList.data);
      if (subjectList.ok) setSubjects(subjectList.data);
      setLoading(false);
    });
  }, []);

  async function selectStudent({ student }) {
    setSelected(student); setMsg(null); setGradesLoading(true);
    const { ok, data } = await apiJson(`/api/grades?studentId=${student._id}`);
    if (ok) setGrades(data);
    setGradesLoading(false);
  }

  async function handleSubmit(grade) {
    setSaving(true); setMsg(null);
    const { ok, data, message } = await apiJson("/api/grades", {
      method: "POST",
      body: JSON.stringify({ ...grade, studentId: selected._id }),
    });
    setSaving(false);
    if (ok) {
      setGrades((prev) => [data, ...prev]);
      setMsg({ ok: true, text: "Grade saved successfully." });
    } else {
      setMsg({ ok: false, text: message || "Failed to save grade." });
    }
    return ok;
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 900 }}>
      <PageHeader title="Grades" subtitle="Record and review student grades" />

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 20, alignItems: "start" }}>
        <EntityList label="Students" items={students.map(studentItem)} selectedId={selected?._id} onSelect={selectStudent} />

        {selected ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card">
              <p style={{ fontWeight: 600, fontSize: 14, color: "var(--text)", marginBottom: 14 }}>Add Grade — {selected.userId?.name}</p>
              <Alert message={msg} style={{ marginBottom: 12 }} />
              <GradeForm subjects={subjects} onSubmit={handleSubmit} saving={saving} />
            </div>

            <div>
              <SectionLabel style={{ marginBottom: 10 }}>Grade History</SectionLabel>
              <GradesTable grades={grades} loading={gradesLoading} />
            </div>
          </div>
        ) : (
          <DetailPlaceholder>← Select a student to manage grades</DetailPlaceholder>
        )}
      </div>
    </div>
  );
}
