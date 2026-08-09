import TableWrap from "@/components/ui/TableWrap";
import { percentage, scoreColor } from "@/app/lib/display";

export default function GradesTable({ grades, loading = false, emptyText = "No grades recorded yet.", markFontSize }) {
  return (
    <TableWrap loading={loading} empty={grades.length === 0} emptyText={emptyText}>
      <table>
        <thead><tr><th>Subject</th><th>Exam</th><th>Term</th><th>Marks</th><th>Remarks</th></tr></thead>
        <tbody>
          {grades.map((g) => (
            <tr key={g._id}>
              <td style={{ fontWeight: 500 }}>{g.subjectId?.name || "—"}</td>
              <td className="td-muted">{g.examType || "—"}</td>
              <td className="td-muted">{g.term || "—"}</td>
              <td>
                <span style={{ fontWeight: 700, fontSize: markFontSize, color: scoreColor(percentage(g.marksObtained, g.totalMarks)) }}>
                  {g.marksObtained}/{g.totalMarks}
                </span>
              </td>
              <td className="td-muted">{g.remarks || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}
