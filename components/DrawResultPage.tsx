import Link from "next/link";
import { Clock3 } from "lucide-react";
import type { LotteryResult, DrawSlug } from "@/lib/results";
import { DRAWS, DRAW_PAGES } from "@/lib/results";
import { addDaysISO, formatDateIST, toDDMMYYYY } from "@/lib/dates";
import Breadcrumbs from "@/components/Breadcrumbs";
import ResultCard from "@/components/ResultCard";
import PrizeTable from "@/components/PrizeTable";
import FAQ from "@/components/FAQ";
import ShareButtons from "@/components/ShareButtons";
import AdSlot from "@/components/AdSlot";

export default function DrawResultPage({
  slug,
  result,
  dateISO,
  faqs,
}: {
  slug: DrawSlug;
  result: LotteryResult;
  dateISO: string;
  faqs: { q: string; a: string }[];
}) {
  const draw = DRAWS.find((d) => d.slug === slug) ?? DRAWS[0];
  const prevISO = addDaysISO(dateISO, -1);
  const nextISO = addDaysISO(dateISO, 1);
  const otherDraws = DRAWS.filter((d) => d.slug !== slug);

  return (
    <div>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Today Result", path: "/lottery-sambad-result-today" },
          { name: `${draw.name} ${draw.draw_time_label} Result` },
        ]}
      />

      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy md:text-4xl">
          Lottery Sambad {draw.draw_time_label} Result — {draw.name}
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-slate-600">
          <Clock3 className="h-4 w-4" aria-hidden />
          {formatDateIST(dateISO)} · Draw time {draw.draw_time_label} IST · {draw.state} State Lottery · First
          prize {draw.first_prize_amount}
        </p>
      </div>

      <AdSlot placement="header" />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ResultCard result={result} />
          <div className="mt-6">
            <h2 className="mb-3 text-xl font-bold text-navy">Complete Prize Table</h2>
            <PrizeTable result={result} />
          </div>
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <p>
              <strong className="text-navy">Source:</strong> results are published only after the official
              result sheet is released by the {draw.state} state lottery department and verified by our editorial
              team. See our{" "}
              <Link href="/result-verification-policy" className="text-navy underline">
                result verification policy
              </Link>
              . Always cross-check a winning number with the official sheet or gazette before claiming a prize.
            </p>
            {result.updated_at && (
              <p className="mt-2">Last updated: {new Date(result.updated_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST.</p>
            )}
          </div>
          <div className="mt-6">
            <ShareButtons title={`Lottery Sambad ${draw.draw_time_label} Result ${formatDateIST(dateISO)}`} />
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-lg font-bold text-navy">Other draws today</h2>
            <ul className="space-y-2">
              {otherDraws.map((d) => (
                <li key={d.slug}>
                  <Link href={DRAW_PAGES[d.slug]} className="font-medium text-navy no-underline hover:underline">
                    {d.name} — {d.draw_time_label} Result
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/lottery-sambad-result-today" className="font-medium text-navy no-underline hover:underline">
                  All three draws today
                </Link>
              </li>
              <li>
                <Link href="/lottery-sambad-chart" className="font-medium text-navy no-underline hover:underline">
                  Monthly result chart
                </Link>
              </li>
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-lg font-bold text-navy">Browse by day</h2>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/lottery-sambad-result-${toDDMMYYYY(prevISO)}`}
                className="rounded-lg border border-navy px-3 py-2 text-sm font-semibold text-navy no-underline hover:bg-navy-50"
              >
                ← Previous day
              </Link>
              <Link
                href={`/lottery-sambad-result-${toDDMMYYYY(nextISO)}`}
                className="rounded-lg border border-navy px-3 py-2 text-sm font-semibold text-navy no-underline hover:bg-navy-50"
              >
                Next day →
              </Link>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              <Link href="/old-lottery-sambad-result" className="text-navy underline">
                Search old results
              </Link>{" "}
              by date or browse the{" "}
              <Link href="/lottery-sambad-chart" className="text-navy underline">
                monthly chart
              </Link>
              .
            </p>
          </div>
          <AdSlot placement="sidebar" />
        </aside>
      </div>

      <div className="mt-10">
        <FAQ faqs={faqs} />
      </div>
    </div>
  );
}
