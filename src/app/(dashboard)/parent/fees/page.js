"use client";

import { useEffect, useState } from "react";
import { apiJson } from "@/app/lib/api";
import { feeBadge, formatDate, pluralize } from "@/app/lib/display";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import TableWrap from "@/components/ui/TableWrap";

export default function ParentFeesPage() {
  const [fees, setFees]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiJson("/api/fees").then(({ ok, data }) => {
      if (ok) setFees(data);
      setLoading(false);
    });
  }, []);

  const outstanding = fees.filter((f) => f.status !== "paid").reduce((sum, f) => sum + f.amount, 0);

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 800 }}>
      <PageHeader
        title="Fees"
        subtitle={`${pluralize(fees.length, "record")} across your children`}
        action={outstanding > 0 && (
          <div className="stat-card" style={{ textAlign: "center", minWidth: 120 }}>
            <div className="stat-value" style={{ color: "var(--red)" }}>${outstanding}</div>
            <div className="stat-label">Outstanding</div>
          </div>
        )}
      />

      <TableWrap empty={fees.length === 0} emptyText="No fee records yet.">
        <table>
          <thead><tr><th>Student</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Receipt</th></tr></thead>
          <tbody>
            {fees.map((f) => (
              <tr key={f._id}>
                <td style={{ fontWeight: 500 }}>{f.studentId?.userId?.name || "—"}</td>
                <td style={{ fontWeight: 600 }}>${f.amount}</td>
                <td className="td-muted">{formatDate(f.dueDate)}</td>
                <td><span className={`badge ${feeBadge(f.status)}`}>{f.status}</span></td>
                <td className="td-muted">{f.receiptNo || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
