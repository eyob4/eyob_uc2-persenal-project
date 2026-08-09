"use client";

import { SectionLabel } from "@/components/ui/PageHeader";

/**
 * Selectable sidebar list used by the pages that pick a student or a contact
 * before showing a detail panel.
 * Items are `{ id, name, sub }`.
 */
export default function EntityList({ label, items, selectedId, onSelect, emptyText }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <SectionLabel style={{ marginBottom: 4 }}>{label}</SectionLabel>}
      {items.length === 0 && emptyText && <p style={{ fontSize: 12, color: "var(--text-2)" }}>{emptyText}</p>}
      {items.map((item) => {
        const selected = selectedId === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            style={{
              background: selected ? "rgba(79,126,248,0.12)" : "var(--surface)",
              border: `1px solid ${selected ? "var(--accent)" : "var(--border)"}`,
              borderRadius: 10, padding: "10px 12px", textAlign: "left", cursor: "pointer", transition: "all 0.12s",
            }}
          >
            <p style={{ fontWeight: 600, fontSize: 13, color: "var(--text)" }}>{item.name}</p>
            {item.sub && <p style={{ fontSize: 11, color: "var(--text-2)", marginTop: 2 }}>{item.sub}</p>}
          </button>
        );
      })}
    </div>
  );
}

/** Maps a populated Student document onto the `EntityList` item shape. */
export function studentItem(student) {
  return { id: student._id, name: student.userId?.name || "—", sub: student.classId?.name || "No class", student };
}

export function DetailPlaceholder({ children }) {
  return (
    <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 200 }}>
      <p style={{ color: "var(--text-2)", fontSize: 13 }}>{children}</p>
    </div>
  );
}
