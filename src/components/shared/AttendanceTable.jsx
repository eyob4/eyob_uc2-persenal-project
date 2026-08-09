import TableWrap from "@/components/ui/TableWrap";
import { attendanceBadge, formatDate } from "@/app/lib/display";

export default function AttendanceTable({ records, loading = false, emptyText = "No attendance records yet." }) {
  return (
    <TableWrap loading={loading} empty={records.length === 0} emptyText={emptyText}>
      <table>
        <thead><tr><th>Date</th><th>Status</th></tr></thead>
        <tbody>
          {records.map((r) => (
            <tr key={r._id}>
              <td className="td-muted">{formatDate(r.date)}</td>
              <td><span className={`badge ${attendanceBadge(r.status)}`}>{r.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}
