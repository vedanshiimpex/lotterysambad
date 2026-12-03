import type { LotteryResult } from "@/lib/results";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

export default function PrizeTable({ result }: { result: LotteryResult }) {
  if (!result.prize_table || result.prize_table.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
        Full prize table will appear after the official result sheet is published and verified. Until then, only
        the first prize (when published) is shown above. We do not guess or fill in prize numbers in advance.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Prize</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Winning Number(s)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {result.prize_table.map((tier, i) => (
          <TableRow key={`${tier.prize}-${i}`}>
            <TableCell className="font-semibold text-navy">{tier.prize}</TableCell>
            <TableCell>{tier.amount}</TableCell>
            <TableCell className="font-mono">{tier.numbers.length > 0 ? tier.numbers.join(", ") : "—"}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
