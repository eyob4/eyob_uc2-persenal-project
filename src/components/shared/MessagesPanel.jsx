"use client";

import { useEffect, useState, useRef } from "react";
import { apiJson } from "@/app/lib/api";
import EntityList, { DetailPlaceholder } from "@/components/shared/EntityList";
import PageHeader from "@/components/ui/PageHeader";

export default function MessagesPanel({ recipients, currentUserId }) {
  const [selected, setSelected] = useState(null);
  const [thread, setThread]     = useState([]);
  const [loading, setLoading]   = useState(false);
  const [text, setText]         = useState("");
  const [sending, setSending]   = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [thread]);

  async function selectRecipient(r) {
    setSelected(r); setLoading(true);
    const { ok, data } = await apiJson(`/api/messages?with=${r.id}`);
    if (ok) setThread(data);
    setLoading(false);
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    const { ok, data } = await apiJson("/api/messages", { method: "POST", body: JSON.stringify({ receiverId: selected.id, content: text }) });
    setSending(false);
    if (ok) {
      setThread((prev) => [...prev, data]);
      setText("");
    }
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <PageHeader title="Messages" subtitle="Send and receive messages" />

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 20, alignItems: "start" }}>
        <EntityList
          label="Contacts"
          items={recipients}
          selectedId={selected?.id}
          onSelect={selectRecipient}
          emptyText="No contacts available yet."
        />

        {selected ? (
          <div className="card" style={{ display: "flex", flexDirection: "column", height: 480, padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)", fontWeight: 600, fontSize: 14, color: "var(--text)" }}>
              {selected.name}
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              {loading
                ? <p style={{ color: "var(--text-2)", fontSize: 13 }}>Loading…</p>
                : thread.length === 0
                ? <p style={{ color: "var(--text-2)", fontSize: 13 }}>No messages yet. Say hello!</p>
                : thread.map((m) => {
                    const senderId = m.senderId?._id || m.senderId;
                    const mine = senderId === currentUserId;
                    return (
                      <div key={m._id} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "75%" }}>
                        <div style={{
                          background: mine ? "var(--accent)" : "var(--surface2)",
                          color: mine ? "#fff" : "var(--text)",
                          borderRadius: 12,
                          padding: "8px 12px",
                          fontSize: 13,
                          lineHeight: 1.5,
                        }}>
                          {m.content}
                        </div>
                        <p style={{ fontSize: 10, color: "var(--text-3)", marginTop: 3, textAlign: mine ? "right" : "left" }}>
                          {new Date(m.createdAt).toLocaleString()}
                        </p>
                      </div>
                    );
                  })
              }
              <div ref={bottomRef} />
            </div>
            <form onSubmit={handleSend} style={{ display: "flex", gap: 8, padding: 12, borderTop: "1px solid var(--border)" }}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" className="input" style={{ flex: 1 }} />
              <button type="submit" disabled={sending} className="btn btn-primary" style={{ padding: "8px 18px" }}>Send</button>
            </form>
          </div>
        ) : (
          <DetailPlaceholder>← Select a contact to start messaging</DetailPlaceholder>
        )}
      </div>
    </div>
  );
}
