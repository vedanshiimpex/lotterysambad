import Link from "next/link";
import { CalendarDays, Clock3, Download, FileText, Hourglass } from "lucide-react";
import type { LotteryResult } from "@/lib/results";
import { drawBySlug } from "@/lib/results";
import { formatDateIST, toDDMMYYYY } from "@/lib/dates";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

const STATUS_META: Record<LotteryResult["status"], { label: string; variant: "success" | "warning" | "info" | "danger" }> = {
  published: { label: "Published", variant: "success" },
  awaited: { label: "Result Awaited", variant: "warning" },
  pending_verification: { label: "Pending Verification", variant: "info" },
  failed: { label: "Unavailable", variant: "danger" },
};

export default function ResultCard({ result }: { result: LotteryResult }) {
  const draw = drawBySlug(result.draw_slug);
  const status = STATUS_META[result.status];
  const detailHref = `/lottery-sambad-result-${toDDMMYYYY(result.draw_date)}?draw=${result.draw_slug}`;
  const isPublished = result.status === "published" && !!result.first_prize;

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="bg-navy-50">
        <CardTitle className="flex items-start justify-between gap-2">
          <span>{result.draw_name}</span>
          <Badge variant={status.variant}>{status.label}</Badge>
        </CardTitle>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-4 w-4" aria-hidden /> {formatDateIST(result.draw_date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-4 w-4" aria-hidden /> {draw?.draw_time_label ?? ""} IST · {draw?.state ?? ""}
          </span>
        </p>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {isPublished ? (
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              1st Prize ({result.first_prize_amount ?? draw?.first_prize_amount ?? "₹1 Crore"})
            </p>
            <p className="mt-1 font-mono text-4xl font-extrabold tracking-wide text-brand-green" aria-label={`First prize winning number ${result.first_prize}`}>
              {result.first_prize}
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-lg bg-amber-50 px-4 py-3">
            <Hourglass className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
            <div>
              <p className="font-bold text-amber-800">Result Awaited</p>
              <p className="text-sm text-amber-700">
                The official result for this draw has not been published yet. Please check back shortly after the
                draw time. We never publish numbers before the official announcement.
              </p>
            </div>
          </div>
        )}

        {result.sheet_image_url && (
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result.sheet_image_url}
              alt={`${result.draw_name} official result sheet for ${formatDateIST(result.draw_date)}`}
              className="w-full rounded-lg border border-slate-200"
              loading="lazy"
            />
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-2">
          {result.sheet_pdf_url ? (
            <a
              href={result.sheet_pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-green px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-green-700"
            >
              <Download className="h-4 w-4" aria-hidden /> Download PDF
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="Available after publication"
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-500"
            >
              <Download className="h-4 w-4" aria-hidden /> Download PDF
            </button>
          )}
          <Link
            href={detailHref}
            className="inline-flex items-center gap-2 rounded-lg border border-navy px-4 py-2 text-sm font-semibold text-navy no-underline hover:bg-navy-50"
          >
            <FileText className="h-4 w-4" aria-hidden /> View complete result
          </Link>
        </div>

        {result.updated_at && (
          <p className="text-xs text-slate-500">
            Last updated:{" "}
            {new Intl.DateTimeFormat("en-IN", {
              timeZone: "Asia/Kolkata",
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            }).format(new Date(result.updated_at))}{" "}
            IST
          </p>
        )}
      </CardContent>
    </Card>
  );
}
