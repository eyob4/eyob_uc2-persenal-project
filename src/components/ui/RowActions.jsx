/** Edit/Delete buttons rendered in the last cell of the admin tables. */
export default function RowActions({ onEdit, onDelete }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {onEdit && <button onClick={onEdit} className="btn btn-ghost" style={{ padding: "4px 10px", fontSize: 12 }}>Edit</button>}
      {onDelete && <button onClick={onDelete} className="btn btn-danger" style={{ padding: "4px 10px", fontSize: 12 }}>Delete</button>}
    </div>
  );
}

/** Small rounded avatar showing a person's initial, used inside table rows. */
export function RowAvatar({ initial, background, color }) {
  return (
    <div style={{ width: 30, height: 30, borderRadius: 8, background, color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
      {initial}
    </div>
  );
}
