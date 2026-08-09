"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import MessagesPanel from "@/components/shared/MessagesPanel";

export default function TeacherMessagesPage() {
  const [recipients, setRecipients] = useState([]);
  const [userId, setUserId]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");

  useEffect(() => {
    Promise.all([apiRequest("/api/students"), apiRequest("/api/auth/me")]).then(([studentsRes, meRes]) => {
      const failed = [studentsRes, meRes].find((r) => !r.ok);
      if (failed) setError(failed.message);
      if (meRes.ok) setUserId(meRes.data?.id ?? null);
      if (studentsRes.ok) {
        const parents = (studentsRes.data || [])
          .filter((s) => s.parentId?.userId)
          .map((s) => ({
            id: s.parentId.userId._id,
            name: s.parentId.userId.name,
            sub: `Parent of ${s.userId?.name || "student"}`,
          }));
        const unique = Array.from(new Map(parents.map((p) => [p.id, p])).values());
        setRecipients(unique);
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
