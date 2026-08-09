import SubmitButton from "@/components/ui/SubmitButton";

/** Titled card that wraps the create/edit forms on the admin pages. */
export default function FormCard({ title, children }) {
  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <p style={{ fontWeight: 600, color: "var(--text)", marginBottom: 14, fontSize: 14 }}>{title}</p>
      {children}
    </div>
  );
}

/** Submit (+ optional Cancel) row spanning the full width of a form grid. */
export function FormActions({ saving, submitLabel, onCancel }) {
  return (
    <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8 }}>
      <SubmitButton saving={saving}>{submitLabel}</SubmitButton>
      {onCancel && <button type="button" onClick={onCancel} className="btn btn-ghost" style={{ padding: "9px 16px" }}>Cancel</button>}
    </div>
  );
}

/** Toggle button used as the `PageHeader` action to open a create form. */
export function NewButton({ open, onClick, label }) {
  return (
    <button onClick={onClick} className="btn btn-primary" style={{ padding: "8px 16px" }}>
      {open ? "Cancel" : `+ ${label}`}
    </button>
  );
}
