"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/app/lib/api";
import { feeBadge, formatDate } from "@/app/lib/display";
import { useFormFields } from "@/hooks/useFormFields";
import EntityList, { DetailPlaceholder, studentItem } from "@/components/shared/EntityList";
import Alert from "@/components/ui/Alert";
import PageHeader, { SectionLabel } from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import SubmitButton from "@/components/ui/SubmitButton";
import TableWrap from "@/components/ui/TableWrap";

const EMPTY = { amount: "", dueDate: "", status: "unpaid", receiptNo: "" };

export default function AdminFeesPage() {
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [fees, setFees]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [feesLoading, setFeesLoading] = useState(false);
  const { values: form, set, reset } = useFormFields(EMPTY);
  const [msg, setMsg]           = useState(null);
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    apiJson("/api/students").then(({ ok, data }) => {
      if (ok) setStudents(data);
      setLoading(false);
    });
  }, []);

  async function selectStudent({ student }) {
    setSelected(student); setMsg(null); setFeesLoading(true);
    const { ok, data } = await apiJson(`/api/fees?studentId=${student._id}`);
    if (ok) setFees(data);
    setFeesLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true); setMsg(null);
    const { ok, data, message } = await apiJson("/api/fees", {
      method: "POST",
      body: JSON.stringify({ ...form, studentId: selected._id, amount: Number(form.amount) }),
    });
    setSaving(false);
    if (ok) {
      setFees((prev) => [data, ...prev]);
      setMsg({ ok: true, text: "Fee created." });
      reset();
    } else {
      setMsg({ ok: false, text: message || "Failed." });
    }
  }

  async function markPaid(fee) {
    const { ok, data } = await apiJson(`/api/fees/${fee._id}`, {
      method: "PUT",
      body: JSON.stringify({ status: "paid", paymentDate: new Date().toISOString().slice(0, 10) }),
    });
    if (ok) setFees((prev) => prev.map((f) => (f._id === fee._id ? data : f)));
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 900 }}>
      <PageHeader title="Fees" subtitle="Manage student fee records" />

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 20, alignItems: "start" }}>
        <EntityList label="Students" items={students.map(studentItem)} selectedId={selected?._id} onSelect={selectStudent} />

        {selected ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card">
              <p style={{ fontWeight: 600, fontSize: 14, color: "var(--text)", marginBottom: 14 }}>New Fee — {selected.userId?.name}</p>
              <Alert message={msg} style={{ marginBottom: 12 }} />
              <form onSubmit={handleSubmit} className="form-grid form-grid-2">
                <div><label className="form-label">Amount</label><input type="number" min="0" value={form.amount} onChange={set("amount")} placeholder="500" required className="input" /></div>
                <div><label className="form-label">Due Date</label><input type="date" value={form.dueDate} onChange={set("dueDate")} required className="input" /></div>
                <div>
                  <label className="form-label">Status</label>
                  <select value={form.status} onChange={set("status")} className="input">
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
                <div><label className="form-label">Receipt No.</label><input value={form.receiptNo} onChange={set("receiptNo")} placeholder="Optional" className="input" /></div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <SubmitButton saving={saving}>Create Fee</SubmitButton>
                </div>
              </form>
            </div>

            <div>
              <SectionLabel style={{ marginBottom: 10 }}>Fee History</SectionLabel>
              <TableWrap loading={feesLoading} empty={fees.length === 0} emptyText="No fee records yet.">
                <table>
                  <thead><tr><th>Amount</th><th>Due Date</th><th>Status</th><th>Receipt</th><th></th></tr></thead>
                  <tbody>
                    {fees.map((f) => (
                      <tr key={f._id}>
                        <td style={{ fontWeight: 600 }}>${f.amount}</td>
                        <td className="td-muted">{formatDate(f.dueDate)}</td>
                        <td><span className={`badge ${feeBadge(f.status)}`}>{f.status}</span></td>
                        <td className="td-muted">{f.receiptNo || "—"}</td>
                        <td>
                          {f.status !== "paid" && (
                            <button onClick={() => markPaid(f)} className="btn btn-ghost" style={{ padding: "4px 10px", fontSize: 12 }}>Mark Paid</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            </div>
          </div>
        ) : (
          <DetailPlaceholder>← Select a student to manage fees</DetailPlaceholder>
        )}
      </div>
    </div>
  );
}
