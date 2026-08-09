"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import MessagesPanel from "@/components/shared/MessagesPanel";

export default function ParentMessagesPage() {
  const [recipients, setRecipients] = useState([]);
  const [userId, setUserId]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");

  useEffect(() => {
    Promise.all([apiRequest("/api/teachers"), apiRequest("/api/auth/me")]).then(([teachersRes, meRes]) => {
      const failed = [teachersRes, meRes].find((r) => !r.ok);
      if (failed) setError(failed.message);
      if (meRes.ok) setUserId(meRes.data?.id ?? null);
      if (teachersRes.ok) {
        setRecipients(
          (teachersRes.data || [])
            .filter((t) => t.userId)
            .map((t) => ({ id: t.userId._id, name: t.userId.name, sub: "Teacher" }))
        );
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-2)" }}><span className="spinner" /> Loading…</div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return <MessagesPanel recipients={recipients} currentUserId={userId} />;
}
