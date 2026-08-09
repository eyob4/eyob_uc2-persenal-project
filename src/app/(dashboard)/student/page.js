"use client";

import { useEffect, useState } from "react";
import { apiJsonAll } from "@/app/lib/api";
import { averagePercentage, initial, scoreColor } from "@/app/lib/display";
import GradesTable from "@/components/shared/GradesTable";
import Spinner from "@/components/ui/Spinner";

export default function StudentDashboard() {
  const [profile, setProfile]   = useState(null);
  const [grades, setGrades]     = useState([]);
  const [tab, setTab]           = useState("profile");
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    apiJsonAll(["/api/students", "/api/grades"]).then(([students, gradeList]) => {
      if (students.ok) setProfile(students.data[0] || null);
      if (gradeList.ok) setGrades(gradeList.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <Spinner />;
  if (!profile) return <div className="alert alert-error">Profile not found. Ask your admin to complete your student profile.</div>;

  const avgPct = averagePercentage(grades);

  return (
    <div style={{ maxWidth: 760 }}>
      {/* Profile header */}
      <div className="card" style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(16,185,129,0.15)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 22, flexShrink: 0 }}>
          {initial(profile.userId?.name)}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 700, fontSize: 16, color: "var(--text)" }}>{profile.userId?.name}</p>
          <p style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>{profile.userId?.email}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          {profile.classId && <span className="badge badge-green">{profile.classId.name}</span>}
          {avgPct !== null && <p style={{ fontSize: 12, color: "var(--text-2)", marginTop: 6 }}>Avg: <strong style={{ color: scoreColor(avgPct) }}>{avgPct}%</strong></p>}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 16 }}>
        {["profile","grades"].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`tab ${tab === t ? "active" : ""}`}>{t}</button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {[
            ["Full name", profile.userId?.name || "—"],
            ["Roll number", profile.rollNumber || "—"],
            ["Class", profile.classId?.name || "—"],
            ["Email", profile.userId?.email || "—"],
            ["Parent", profile.parentId?.userId?.name || "—"],
          ].map(([k, v]) => (
            <div key={k} className="profile-row" style={{ padding: "12px 20px" }}>
              <span className="profile-key">{k}</span>
              <span className="profile-value">{v}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "grades" && <GradesTable grades={grades} />}
    </div>
  );
}
