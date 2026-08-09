/** Renders a `{ ok, text }` feedback message, or nothing when there is none. */
export default function Alert({ message, style }) {
  if (!message) return null;
  return <div className={`alert ${message.ok ? "alert-success" : "alert-error"}`} style={style}>{message.text}</div>;
}
