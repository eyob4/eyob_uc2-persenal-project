"use client";

import { useState } from "react";
import Link from "next/link";
import { publicPost } from "@/app/lib/api";
import AuthShell, { AuthForm, AuthField } from "@/components/shared/AuthShell";
import SubmitButton from "@/components/ui/SubmitButton";

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState("");
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setError("");
    const { ok, message } = await publicPost("/api/auth/forgot-password", { email });
    setLoading(false);
    if (!ok) {
      setError(message || "Something went wrong");
      return;
    }
    setSent(true);
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll email you a link to reset it"
      footer={
        <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-2)" }}>
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>Back to sign in</Link>
        </p>
      }
    >
      {sent ? (
        <div className="alert alert-success">
          If that email is registered, a reset link has been sent.
        </div>
      ) : (
        <AuthForm onSubmit={handleSubmit}>
          <AuthField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="you@school.com" required />

          {error && <div className="alert alert-error">{error}</div>}

          <SubmitButton saving={loading} savingLabel="Sending…" style={{ width: "100%", marginTop: 4, padding: "10px" }}>
            Send Reset Link
          </SubmitButton>
        </AuthForm>
      )}
    </AuthShell>
  );
}
