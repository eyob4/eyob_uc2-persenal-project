export default function Spinner({ label = "Loading…" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-2)" }}>
      <span className="spinner" /> {label}
    </div>
  );
}

export function ButtonSpinner() {
  return <span className="spinner" style={{ borderTopColor: "#fff" }} />;
}
