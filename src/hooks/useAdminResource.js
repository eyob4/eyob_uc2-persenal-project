"use client";

import { useCallback, useEffect, useState } from "react";
import { apiJson } from "@/app/lib/api";

/**
 * List + create/edit/delete plumbing shared by the admin management pages:
 * keeps the collection, the feedback message and which form panel is open,
 * and reloads the list after every successful write.
 *
 * `label` is the singular entity name used in the feedback messages.
 */
export function useAdminResource({ listPath, label }) {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState(null);
  const [mode, setMode]       = useState(null); // null | "new" | "edit"
  const [editId, setEditId]   = useState(null);

  const reload = useCallback(() => apiJson(listPath).then(({ ok, data }) => {
    if (ok) setItems(data);
    setLoading(false);
  }), [listPath]);

  useEffect(() => {
    apiJson(listPath).then(({ ok, data }) => {
      if (ok) setItems(data);
      setLoading(false);
    });
  }, [listPath]);

  const submit = useCallback(async (path, options, successText) => {
    setSaving(true); setMsg(null);
    const { ok, message } = await apiJson(path, options);
    setSaving(false);
    if (!ok) {
      setMsg({ ok: false, text: message || "Failed." });
      return false;
    }
    setMsg({ ok: true, text: successText });
    setMode(null); setEditId(null);
    await reload();
    return true;
  }, [reload]);

  const createAccount = (role, form) =>
    submit("/api/users", { method: "POST", body: JSON.stringify({ ...form, role }) }, `${label} account "${form.name}" created.`);

  const updateProfile = (id, body) =>
    submit(`${listPath}/${id}`, { method: "PUT", body: JSON.stringify(body) }, `${label} updated.`);

  const create = (body, successText) =>
    submit(listPath, { method: "POST", body: JSON.stringify(body) }, successText);

  async function remove(id, { confirmText = `Delete this ${label.toLowerCase()} profile?`, successText = `${label} profile deleted.` } = {}) {
    if (!confirm(confirmText)) return;
    const { ok } = await apiJson(`${listPath}/${id}`, { method: "DELETE" });
    if (ok) {
      setItems((prev) => prev.filter((x) => x._id !== id));
      setMsg({ ok: true, text: successText });
    }
  }

  function toggleNew() {
    setMode((m) => (m === "new" ? null : "new"));
    setMsg(null);
  }

  function startEdit(id) {
    setEditId(id); setMode("edit"); setMsg(null);
  }

  function cancel() {
    setMode(null); setEditId(null);
  }

  return { items, loading, saving, msg, mode, editId, reload, create, createAccount, updateProfile, remove, toggleNew, startEdit, cancel };
}
