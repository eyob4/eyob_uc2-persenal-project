"use client";

import { useEffect, useState } from "react";
import { apiJsonAll } from "@/app/lib/api";
import MessagesPanel from "@/components/shared/MessagesPanel";
import Spinner from "@/components/ui/Spinner";

export default function ParentMessagesPage() {
  const [recipients, setRecipients] = useState([]);
  const [userId, setUserId]         = useState(null);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    apiJsonAll(["/api/teachers", "/api/auth/me"]).then(([teachers, me]) => {
      if (me.ok) setUserId(me.data.id);
      if (teachers.ok) {
        setRecipients(
          teachers.data
            .filter((t) => t.userId)
            .map((t) => ({ id: t.userId._id, name: t.userId.name, sub: "Teacher" }))
        );
      }
      setLoading(false);
    });
  }, []);

  if (loading) return <Spinner />;

  return <MessagesPanel recipients={recipients} currentUserId={userId} />;
}
