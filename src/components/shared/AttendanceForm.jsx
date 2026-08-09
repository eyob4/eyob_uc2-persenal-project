"use client";

import { useFormFields } from "@/hooks/useFormFields";
import SubmitButton from "@/components/ui/SubmitButton";

const today = () => new Date().toISOString().slice(0, 10);

/** Date + status attendance form shared by the teacher dashboard and attendance page. */
export default function AttendanceForm({ onSubmit, saving, fullWidthSubmit = false }) {
  const { values: form, set } = useFormFields({ date: today(), status: "present" });

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="form-grid form-grid-2">
      <div>
        <label className="form-label">Date</label>
        <input type="date" value={form.date} onChange={set("date")} required className="input" />
      </div>
      <div>
        <label className="form-label">Status</label>
        <select value={form.status} onChange={set("status")} className="input">
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="late">Late</option>
        </select>
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <SubmitButton saving={saving} style={fullWidthSubmit ? { width: "100%", padding: "10px" } : undefined}>
          Record Attendance
        </SubmitButton>
      </div>
    </form>
  );
}
