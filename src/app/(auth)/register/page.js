"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { publicPost } from "@/app/lib/api";
import { ROLES, capitalize } from "@/app/lib/display";
import { useFormFields } from "@/hooks/useFormFields";
import AuthShell, { AuthForm, AuthField } from "@/components/shared/AuthShell";
import SubmitButton from "@/components/ui/SubmitButton";

const FIELDS = [
  { key: "name",     label: "Full Name", type: "text",     placeholder: "John Doe" },
  { key: "email",    label: "Email",     type: "email",    placeholder: "you@school.com" },
  { key: "password", label: "Password",  type: "password", placeholder: "••••••••" },
];

export default function RegisterPage() {
  const router = useRouter();
  const { values: form, set } = useFormFields({ name: "", email: "", password: "", role: "student" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setError("");
    const { ok, message } = await publicPost("/api/auth/register", form);
    setLoading(false);
    if (!ok) {
      setError(message || "Registration failed");
      return;
    }
    router.push("/login");
  }

  return (
    <AuthShell
      title="Create account"
      subtitle="Join SchoolMS as admin, teacher, student, or parent"
      footer={
        <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-2)" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>Sign in</Link>
        </p>
      }
    >
      <AuthForm onSubmit={handleSubmit}>
        {FIELDS.map(({ key, label, type, placeholder }) => (
          <AuthField key={key} label={label} type={type} value={form[key]} onChange={set(key)}
            placeholder={placeholder} required />
        ))}

        <div>
          <label className="form-label">Role</label>
          <select value={form.role} onChange={set("role")} className="input">
            {ROLES.map((r) => <option key={r} value={r}>{capitalize(r)}</option>)}
          </select>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <SubmitButton saving={loading} savingLabel="Creating…" style={{ width: "100%", marginTop: 4, padding: "10px" }}>
          Create Account
        </SubmitButton>
      </AuthForm>
    </AuthShell>
  );
}
