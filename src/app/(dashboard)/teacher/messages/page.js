"use client";

import { useEffect, useState } from "react";
import { apiJsonAll } from "@/app/lib/api";
import MessagesPanel from "@/components/shared/MessagesPanel";
import Spinner from "@/components/ui/Spinner";

export default function TeacherMessagesPage() {
  const [recipients, setRecipients] = useState([]);
  const [userId, setUserId]         = useState(null);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    apiJsonAll(["/api/students", "/api/auth/me"]).then(([students, me]) => {
      if (me.ok) setUserId(me.data.id);
      if (students.ok) {
        const parents = students.data
          .filter((s) => s.parentId?.userId)
          .map((s) => ({
            id: s.parentId.userId._id,
            name: s.parentId.userId.name,
            sub: `Parent of ${s.userId?.name || "student"}`,
          }));
        setRecipients(Array.from(new Map(parents.map((p) => [p.id, p])).values()));
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <Spinner />;

  return <MessagesPanel recipients={recipients} currentUserId={userId} />;
}
