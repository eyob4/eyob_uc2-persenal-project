export default function PageHeader({ title, subtitle, action }) {
  const style = action ? { display: "flex", alignItems: "flex-start", justifyContent: "space-between" } : undefined;

  return (
    <div className="page-header" style={style}>
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionLabel({ children, style }) {
  return (
    <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: "0.06em", ...style }}>
      {children}
    </p>
  );
}
