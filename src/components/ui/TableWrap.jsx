/** Table container that renders a loading/empty placeholder instead of the table when needed. */
export default function TableWrap({ loading = false, empty = false, emptyText = "Nothing here yet.", children }) {
  return (
    <div className="table-wrap">
      {loading || empty ? <TablePlaceholder>{loading ? "Loading…" : emptyText}</TablePlaceholder> : children}
    </div>
  );
}

export function TablePlaceholder({ children }) {
  return <p style={{ padding: 20, color: "var(--text-2)", fontSize: 13 }}>{children}</p>;
}
