/** Logo + title + card layout shared by the login, register and password pages. */
export default function AuthShell({ title, subtitle, children, footer, belowCard }) {
  return (
    <div className="pub-page">
      <div style={{ width: "100%", maxWidth: 380, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ textAlign: "center", marginBottom: 4 }}>
          <div className="pub-logo" style={{ background: "var(--accent)" }}>S</div>
          <h1 className="pub-title">{title}</h1>
          <p className="pub-sub">{subtitle}</p>
        </div>

        <div className="pub-card">
          {children}
          <hr className="pub-divider" />
          {footer}
        </div>

        {belowCard}
      </div>
    </div>
  );
}

export function AuthForm({ onSubmit, children }) {
  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {children}
    </form>
  );
}

export function AuthField({ label, ...props }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      <input className="input" {...props} />
    </div>
  );
}
