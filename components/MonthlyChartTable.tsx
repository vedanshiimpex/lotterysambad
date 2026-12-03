import Link from "next/link";
import type { ChartRow } from "@/lib/results";
import { formatDateShort, toDDMMYYYY } from "@/lib/dates";
import { MONTH_NAMES } from "@/lib/dates";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

function cell(value: string | null, dateISO: string) {
  if (!value) return <span className="text-slate-400">—</span>;
  return (
    <Link href={`/lottery-sambad-result-${toDDMMYYYY(dateISO)}`} className="font-mono font-semibold text-brand-green no-underline hover:underline">
      {value}
    </Link>
  );
}

export default function MonthlyChartTable({ rows, year, month }: { rows: ChartRow[]; year: number; month: number }) {
  const monthName = MONTH_NAMES[month - 1] ?? "";
  return (
    <div>
      <h3 className="mb-3 text-lg font-bold text-navy">
        {monthName} {year} — First Prize Chart
      </h3>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>1 PM (Dear Morning)</TableHead>
            <TableHead>6 PM (Dear Evening)</TableHead>
            <TableHead>8 PM (Dear Night)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.date}>
              <TableCell>
                <Link href={`/lottery-sambad-result-${toDDMMYYYY(row.date)}`} className="font-medium text-navy no-underline hover:underline">
                  {formatDateShort(row.date)}
                </Link>
              </TableCell>
              <TableCell>{cell(row["1pm"], row.date)}</TableCell>
              <TableCell>{cell(row["6pm"], row.date)}</TableCell>
              <TableCell>{cell(row["8pm"], row.date)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="mt-3 text-xs text-slate-500">
        “—” means no verified published first-prize number is on record for that draw yet. Click a date to open
        the full result for that day.
      </p>
    </div>
  );
}
