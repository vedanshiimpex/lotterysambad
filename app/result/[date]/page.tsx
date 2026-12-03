import { redirect } from "next/navigation";
;
import { parseDDMMYYYY, toDDMMYYYY } from "@/lib/dates";

export default function LegacyResultRedirect({ params }: { params: { date: string } }) {
  const iso = parseDDMMYYYY(params.date);
  if (iso) redirect(`/lottery-sambad-result-${toDDMMYYYY(iso)}`);
  redirect("/old-lottery-sambad-result");
}
