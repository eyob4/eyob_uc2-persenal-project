export const ROLES = ["admin", "teacher", "student", "parent"];

export const ROLE_COLOR = { admin: "#6366f1", teacher: "#8b5cf6", student: "#10b981", parent: "#f59e0b" };

export function scoreColor(pct) {
  return pct >= 80 ? "var(--green)" : pct >= 60 ? "var(--yellow)" : "var(--red)";
}

export function percentage(marksObtained, totalMarks) {
  return totalMarks ? (marksObtained / totalMarks) * 100 : 0;
}

export function averagePercentage(grades) {
  if (!grades.length) return null;
  return Math.round(grades.reduce((sum, g) => sum + percentage(g.marksObtained, g.totalMarks), 0) / grades.length);
}

export function attendanceBadge(status) {
  return status === "present" ? "badge-green" : status === "absent" ? "badge-red" : "badge-yellow";
}

export function feeBadge(status) {
  return status === "paid" ? "badge-green" : status === "overdue" ? "badge-red" : "badge-yellow";
}

export function attendanceSummary(records = []) {
  return {
    present: records.filter((r) => r.status === "present").length,
    absent: records.filter((r) => r.status === "absent").length,
    late: records.filter((r) => r.status === "late").length,
  };
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString();
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function initial(name) {
  return name?.charAt(0).toUpperCase() || "?";
}
