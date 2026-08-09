"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { publicPost } from "@/app/lib/api";
import AuthShell, { AuthForm, AuthField } from "@/components/shared/AuthShell";
import SubmitButton from "@/components/ui/SubmitButton";

const DESTINATIONS = { admin: "/admin", teacher: "/teacher", student: "/student", parent: "/parent" };

const DEMO_ACCOUNTS = [
  ["admin@sms.com", "admin123"],
  ["teacher@sms.com", "teacher123"],
  ["student@sms.com", "student123"],
  ["parent@sms.com", "parent123"],
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setError("");
    const { ok, data, message } = await publicPost("/api/auth/login", { email, password });
    setLoading(false);
    if (!ok) {
      setError(message || "Login failed");
      return;
    }
    router.push(DESTINATIONS[data.user.role] || "/login");
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your SchoolMS account"
      footer={
        <>
          <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-2)" }}>
            No account?{" "}
            <Link href="/register" style={{ color: "var(--accent)", fontWeight: 600 }}>Register</Link>
          </p>
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-2)", marginTop: 6 }}>
            <Link href="/forgot-password" style={{ color: "var(--text-2)" }}>Forgot your password?</Link>
          </p>
        </>
      }
      belowCard={
        <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "14px 16px" }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Demo accounts</p>
          {DEMO_ACCOUNTS.map(([e, p]) => (
            <div key={e} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-2)", padding: "2px 0" }}>
              <span>{e}</span><span style={{ color: "var(--text-3)" }}>{p}</span>
            </div>
          ))}
        </div>
      }
    >
      <AuthForm onSubmit={handleSubmit}>
        <AuthField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="you@school.com" required />
        <AuthField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••" required />

        {error && <div className="alert alert-error">{error}</div>}

        <SubmitButton saving={loading} savingLabel="Signing in…" style={{ width: "100%", marginTop: 4, padding: "10px" }}>
          Sign In
        </SubmitButton>
      </AuthForm>
    </AuthShell>
  );
}
