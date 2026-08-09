"use client";

import { useFormFields } from "@/hooks/useFormFields";
import SubmitButton from "@/components/ui/SubmitButton";

const EMPTY = { subjectId: "", examType: "", marksObtained: "", totalMarks: "", term: "", remarks: "" };

/**
 * Grade entry form shared by the teacher dashboard and the teacher grades page.
 * `onSubmit` receives the numeric-coerced payload and resolves to `true` when
 * the grade was saved, which clears the form.
 */
export default function GradeForm({ subjects, onSubmit, saving, fullWidthSubmit = false }) {
  const { values: form, set, reset } = useFormFields(EMPTY);

  async function handleSubmit(e) {
    e.preventDefault();
    const saved = await onSubmit({
      ...form,
      marksObtained: Number(form.marksObtained),
      totalMarks: Number(form.totalMarks),
    });
    if (saved) reset();
  }

  return (
    <form onSubmit={handleSubmit} className="form-grid form-grid-2">
      <div style={{ gridColumn: "1 / -1" }}>
        <label className="form-label">Subject</label>
        <select value={form.subjectId} onChange={set("subjectId")} required className="input">
          <option value="" disabled>Select a subject</option>
          {subjects.map((sub) => <option key={sub._id} value={sub._id}>{sub.name}</option>)}
        </select>
      </div>
      <div><label className="form-label">Exam Type</label><input value={form.examType} onChange={set("examType")} placeholder="e.g. Midterm" className="input" /></div>
      <div><label className="form-label">Term</label><input value={form.term} onChange={set("term")} placeholder="e.g. Term 1" className="input" /></div>
      <div><label className="form-label">Marks Obtained</label><input type="number" min="0" value={form.marksObtained} onChange={set("marksObtained")} placeholder="85" required className="input" /></div>
      <div><label className="form-label">Total Marks</label><input type="number" min="0" value={form.totalMarks} onChange={set("totalMarks")} placeholder="100" required className="input" /></div>
      <div style={{ gridColumn: "1 / -1" }}><label className="form-label">Remarks</label><input value={form.remarks} onChange={set("remarks")} placeholder="Optional comment" className="input" /></div>
      <div style={{ gridColumn: "1 / -1" }}>
        <SubmitButton saving={saving} style={fullWidthSubmit ? { width: "100%", padding: "10px" } : undefined}>Save Grade</SubmitButton>
      </div>
    </form>
  );
}
