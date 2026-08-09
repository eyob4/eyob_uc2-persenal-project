import { ButtonSpinner } from "@/components/ui/Spinner";

export default function SubmitButton({ saving, savingLabel = "Saving…", children, style, ...props }) {
  return (
    <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: "9px 20px", ...style }} {...props}>
      {saving ? <><ButtonSpinner /> {savingLabel}</> : children}
    </button>
  );
}
