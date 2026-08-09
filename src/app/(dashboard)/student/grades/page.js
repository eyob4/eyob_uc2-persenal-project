"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/app/lib/api";
import { averagePercentage, pluralize, scoreColor } from "@/app/lib/display";
import GradesTable from "@/components/shared/GradesTable";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";

export default function StudentGradesPage() {
  const [grades, setGrades]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiJson("/api/grades").then(({ ok, data }) => {
      if (ok) setGrades(data);
      setLoading(false);
    });
  }, []);

  const avgPct = averagePercentage(grades);

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 760 }}>
      <PageHeader
        title="My Grades"
        subtitle={`${pluralize(grades.length, "grade")} recorded`}
        action={avgPct !== null && (
          <div className="stat-card" style={{ textAlign: "center", minWidth: 100 }}>
            <div className="stat-value" style={{ color: scoreColor(avgPct) }}>{avgPct}%</div>
            <div className="stat-label">Average</div>
          </div>
        )}
      />

      <GradesTable grades={grades} markFontSize={15} />
    </div>
  );
}
