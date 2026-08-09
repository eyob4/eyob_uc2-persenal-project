"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { publicPost } from "@/app/lib/api";
import AuthShell, { AuthForm, AuthField } from "@/components/shared/AuthShell";
import SubmitButton from "@/components/ui/SubmitButton";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [done, setDone]         = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setError("");
    const { ok, message } = await publicPost("/api/auth/reset-password", { token, password });
    setLoading(false);
    if (!ok) {
      setError(message || "Something went wrong");
      return;
    }
    setDone(true);
    setTimeout(() => router.push("/login"), 1500);
  }

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a new password for your account"
      footer={
        <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-2)" }}>
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>Back to sign in</Link>
        </p>
      }
    >
      {!token ? (
        <div className="alert alert-error">Missing or invalid reset link.</div>
      ) : done ? (
        <div className="alert alert-success">Password updated. Redirecting to sign in…</div>
      ) : (
        <AuthForm onSubmit={handleSubmit}>
          <AuthField label="New Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••" required />

          {error && <div className="alert alert-error">{error}</div>}

          <SubmitButton saving={loading} savingLabel="Saving…" style={{ width: "100%", marginTop: 4, padding: "10px" }}>
            Update Password
          </SubmitButton>
        </AuthForm>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
