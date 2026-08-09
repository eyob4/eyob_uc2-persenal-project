"use client";

import { useFormFields } from "@/hooks/useFormFields";
import SubmitButton from "@/components/ui/SubmitButton";

const EMPTY = { name: "", email: "", password: "" };

/**
 * Name/email/password form the admin pages use to create the `User` behind a
 * teacher, parent or student profile.
 */
export default function AccountForm({ onSubmit, saving, submitLabel, namePlaceholder, emailPlaceholder }) {
  const { values: form, set, reset } = useFormFields(EMPTY);

  async function handleSubmit(e) {
    e.preventDefault();
    const created = await onSubmit(form);
    if (created) reset();
  }

  return (
    <form onSubmit={handleSubmit} className="form-grid form-grid-2">
      <div><label className="form-label">Full Name</label><input value={form.name} onChange={set("name")} placeholder={namePlaceholder} required className="input" /></div>
      <div><label className="form-label">Email</label><input type="email" value={form.email} onChange={set("email")} placeholder={emailPlaceholder} required className="input" /></div>
      <div><label className="form-label">Password</label><input type="password" value={form.password} onChange={set("password")} placeholder="••••••••" required className="input" /></div>
      <div style={{ gridColumn: "1 / -1" }}>
        <SubmitButton saving={saving}>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
