"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/app/lib/api";
import { pluralize } from "@/app/lib/display";
import { useFormFields } from "@/hooks/useFormFields";
import AnnouncementCard from "@/components/shared/AnnouncementCard";
import Alert from "@/components/ui/Alert";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import SubmitButton from "@/components/ui/SubmitButton";

const EMPTY = { title: "", message: "", targetRole: "all" };

export default function AnnouncementsList({ canManage = false }) {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const { values: form, set, reset } = useFormFields(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving]     = useState(false);
  const [msg, setMsg]           = useState(null);

  useEffect(() => {
    apiJson("/api/announcements").then(({ ok, data }) => {
      if (ok) setItems(data);
      setLoading(false);
    });
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true); setMsg(null);
    const { ok, data, message } = await apiJson("/api/announcements", { method: "POST", body: JSON.stringify(form) });
    setSaving(false);
    if (ok) {
      setItems((prev) => [data, ...prev]);
      reset(); setShowForm(false);
    } else {
      setMsg({ ok: false, text: message || "Failed." });
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this announcement?")) return;
    const { ok } = await apiJson(`/api/announcements/${id}`, { method: "DELETE" });
    if (ok) setItems((prev) => prev.filter((a) => a._id !== id));
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 760 }}>
      <PageHeader
        title="Announcements"
        subtitle={pluralize(items.length, "announcement")}
        action={canManage && (
          <button onClick={() => { setShowForm((v) => !v); reset(); setMsg(null); }} className="btn btn-primary" style={{ padding: "8px 16px" }}>
            {showForm ? "Cancel" : "+ New Announcement"}
          </button>
        )}
      />

      {canManage && showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <p style={{ fontWeight: 600, color: "var(--text)", marginBottom: 14, fontSize: 14 }}>Post Announcement</p>
          <Alert message={msg} style={{ marginBottom: 12 }} />
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="form-label">Title</label>
              <input value={form.title} onChange={set("title")} placeholder="e.g. Midterm schedule released" required className="input" />
            </div>
            <div>
              <label className="form-label">Message</label>
              <textarea value={form.message} onChange={set("message")} required rows={3} className="input" style={{ resize: "vertical", fontFamily: "inherit" }} />
            </div>
            <div>
              <label className="form-label">Audience</label>
              <select value={form.targetRole} onChange={set("targetRole")} className="input">
                <option value="all">Everyone</option>
                <option value="students">Students</option>
                <option value="teachers">Teachers</option>
                <option value="parents">Parents</option>
              </select>
            </div>
            <div>
              <SubmitButton saving={saving} savingLabel="Posting…">Post</SubmitButton>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {items.length === 0
          ? <div className="card"><p style={{ color: "var(--text-2)", fontSize: 13 }}>No announcements yet.</p></div>
          : items.map((a) => <AnnouncementCard key={a._id} announcement={a} onDelete={canManage ? handleDelete : null} />)
        }
      </div>
    </div>
  );
}
