import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, Search, Table2, FileText, ShieldCheck, ListChecks } from "lucide-react";
import { getTodayResults, getLast7Days, getMonthlyChart, DRAWS, DRAW_PAGES } from "@/lib/results";
import { todayIST, formatDateIST, formatDateShort, toDDMMYYYY } from "@/lib/dates";
import { pageMeta, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import ResultCard from "@/components/ResultCard";
import MonthlyChartTable from "@/components/MonthlyChartTable";
import FAQ from "@/components/FAQ";
import AdSlot from "@/components/AdSlot";
import ISTClock from "@/components/ISTClock";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = pageMeta({
  title: "Lottery Sambad Result Today – 1 PM, 6 PM & 8 PM Results",
  description:
    "Check Lottery Sambad Result Today. Get the latest Dear Lottery 1 PM, 6 PM and 8 PM results, complete result sheets, previous results and daily lottery updates.",
  path: "/",
  keywords: ["Lottery Sambad", "Lottery Sambad Result Today", "Dear Lottery Result", "Nagaland Lottery", "Sikkim Lottery"],
});

const HOME_FAQS = [
  {
    q: "What time is the Lottery Sambad result announced?",
    a: "Lottery Sambad results are announced three times a day: the Dear Morning draw at 1:00 PM, the Dear Evening draw at 6:00 PM and the Dear Night draw at 8:00 PM IST. We publish each result on this website only after the official result sheet is released.",
  },
  {
    q: "How do I check today's Lottery Sambad result?",
    a: "Open this page or the draw page for 1 PM, 6 PM or 8 PM, find the first prize number in the result card, and match it with the number on your ticket. For the full list of prizes, open the complete result for the day and check the prize table.",
  },
  {
    q: "Is Lottery Sambad the same as Dear Lottery?",
    a: "Yes. Lottery Sambad is the commonly used name for the Dear Lottery draws run by the Nagaland and Sikkim state lotteries. The three daily draws are Dear Morning (1 PM), Dear Evening (6 PM) and Dear Night (8 PM).",
  },
  {
    q: "What is the first prize in Lottery Sambad?",
    a: "The advertised first prize for each Dear Lottery draw is ₹1 Crore. The exact prize structure, including consolation and lower-tier prizes, is printed on the official result sheet for each draw.",
  },
  {
    q: "Where can I find old Lottery Sambad results?",
    a: "Use the Old Results page to search by date, or open the monthly result chart to see first-prize numbers day by day. Every past date has its own result page, for example the page for a date in DD-MM-YYYY format.",
  },
  {
    q: "How do I claim a Lottery Sambad prize?",
    a: "Keep the original ticket safe, verify the number against the official result sheet or gazette, and follow the claim process of the state lottery department that ran the draw. Larger prizes usually need the ticket, identity proof and a claim form submitted within the deadline printed on the ticket. Our guide on how lottery prize claims work explains the steps in detail.",
  },
];

const ARTICLES = [
  {
    slug: "how-to-check-lottery-sambad-results",
    title: "How to Check Lottery Sambad Results",
    excerpt: "A step-by-step guide to finding today's 1 PM, 6 PM and 8 PM results and reading the official result sheet correctly.",
  },
  {
    slug: "how-lottery-prize-claims-work",
    title: "How Lottery Prize Claims Work",
    excerpt: "What to do after a win: verification, documents, deadlines and where to submit a claim for Nagaland and Sikkim draws.",
  },
  {
    slug: "understanding-dear-lottery-draws",
    title: "Understanding Dear Lottery Draws",
    excerpt: "Dear Morning, Dear Evening and Dear Night explained — draw times, prize structure and how the three daily draws differ.",
  },
];

export default async function HomePage() {
  const today = todayIST();
  const [results, last7, chart] = await Promise.all([
    getTodayResults(today),
    getLast7Days(today),
    getMonthlyChart(Number(today.slice(0, 4)), Number(today.slice(5, 7))),
  ]);
  const [year, month] = [Number(today.slice(0, 4)), Number(today.slice(5, 7))];

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Lottery Sambad Result Today", path: "/" },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(HOME_FAQS)) }}
      />
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Lottery Sambad Result Today" }]} />

      {/* Hero */}
      <section className="rounded-2xl bg-navy px-6 py-10 text-white md:px-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-green-300">
          {formatDateIST(today)} · <ISTClock showDate={false} />
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight md:text-5xl">Lottery Sambad Result Today</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 md:text-lg">
          Check the latest Dear Lottery results for today — 1 PM, 6 PM and 8 PM — published here only after the
          official result sheet is released and verified. Match your ticket number with the first prize and the
          full prize table, download the result PDF when available, and look up any past date.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {DRAWS.map((d) => (
            <Link
              key={d.slug}
              href={DRAW_PAGES[d.slug]}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-green px-5 py-3 font-semibold text-white no-underline hover:bg-green-700"
            >
              <Clock3 className="h-5 w-5" aria-hidden /> {d.draw_time_label} Result
            </Link>
          ))}
          <Link
            href="/lottery-sambad-chart"
            className="inline-flex items-center gap-2 rounded-lg border border-white/60 px-5 py-3 font-semibold text-white no-underline hover:bg-white/10"
          >
            <Table2 className="h-5 w-5" aria-hidden /> Monthly Chart
          </Link>
        </div>
      </section>

      {/* Today's results */}
      <section aria-label="Today's results" className="mt-8">
        <h2 className="mb-4 text-2xl font-bold text-navy">Today&apos;s Results — {formatDateIST(today)}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {results.map((r) => (
            <ResultCard key={r.draw_slug} result={r} />
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Draws are held at 1:00 PM, 6:00 PM and 8:00 PM IST. If a card says “Result Awaited”, the official sheet
          for that draw has not been released yet — refresh the page after the draw time.
        </p>
      </section>

      <AdSlot placement="in-content" />

      {/* Latest updates */}
      <section aria-label="Latest updates" className="mt-10">
        <h2 className="mb-4 text-2xl font-bold text-navy">Latest Updates &amp; Guides</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {ARTICLES.map((a) => (
            <article key={a.slug} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <FileText className="h-6 w-6 text-navy" aria-hidden />
              <h3 className="mt-3 text-lg font-bold text-navy">
                <Link href={`/articles/${a.slug}`} className="no-underline hover:underline">
                  {a.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{a.excerpt}</p>
              <Link href={`/articles/${a.slug}`} className="mt-3 inline-block text-sm font-semibold text-brand-green no-underline hover:underline">
                Read the guide →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Previous 7 days */}
      <section aria-label="Previous results" className="mt-10">
        <h2 className="mb-4 text-2xl font-bold text-navy">Previous 7 Days</h2>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-navy-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-navy">Date</th>
                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-navy">1 PM</th>
                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-navy">6 PM</th>
                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-navy">8 PM</th>
                <th className="px-4 py-3 text-left text-xs font-bold uppercase text-navy">Full Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {last7.map((day) => (
                <tr key={day.date} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-navy">{formatDateShort(day.date)}</td>
                  {day.results.map((r) => (
                    <td key={r.draw_slug} className="px-4 py-3 font-mono">
                      {r.status === "published" && r.first_prize ? r.first_prize : "Awaited"}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <Link href={`/lottery-sambad-result-${toDDMMYYYY(day.date)}`} className="font-semibold text-brand-green no-underline hover:underline">
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3">
          <Link href="/old-lottery-sambad-result" className="inline-flex items-center gap-1 font-semibold text-navy no-underline hover:underline">
            <Search className="h-4 w-4" aria-hidden /> Search all old results
          </Link>
        </p>
      </section>

      {/* Monthly chart preview */}
      <section aria-label="Monthly chart preview" className="mt-10">
        <h2 className="mb-4 text-2xl font-bold text-navy">This Month&apos;s Result Chart</h2>
        <MonthlyChartTable rows={chart} year={year} month={month} />
        <p className="mt-3">
          <Link href="/lottery-sambad-chart" className="font-semibold text-navy no-underline hover:underline">
            Open the full monthly chart →
          </Link>
        </p>
      </section>

      <AdSlot placement="between-sections" />

      {/* How to check */}
      <section aria-label="How to check" className="mt-10 rounded-2xl bg-navy-50 px-6 py-8">
        <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold text-navy">
          <ListChecks className="h-6 w-6" aria-hidden /> How to Check Your Lottery Sambad Result
        </h2>
        <ol className="list-decimal space-y-3 pl-6 text-slate-700">
          <li>
            <strong className="text-navy">Note your draw time.</strong> Dear Morning is drawn at 1 PM, Dear
            Evening at 6 PM and Dear Night at 8 PM IST. Check the card for the matching draw.
          </li>
          <li>
            <strong className="text-navy">Match the full ticket number.</strong> Compare every digit of your
            ticket with the first prize number shown. A single digit difference means it is not the first prize —
            then check the lower prize tiers.
          </li>
          <li>
            <strong className="text-navy">Check all prize tiers.</strong> Open the complete result for the day
            and work through the prize table, including consolation prizes, so a smaller win is not missed.
          </li>
          <li>
            <strong className="text-navy">Verify against the official sheet.</strong> Before celebrating or
            claiming, confirm the number on the official result sheet or gazette linked from the result page.
          </li>
          <li>
            <strong className="text-navy">Keep the ticket safe.</strong> The original ticket is required for
            any claim, so store it flat and dry and do not write on the number area.
          </li>
        </ol>
        <p className="mt-4">
          <Link href="/how-to-check-lottery-sambad-results" className="font-semibold text-navy no-underline hover:underline">
            Read the detailed guide →
          </Link>
        </p>
      </section>

      {/* FAQs */}
      <div className="mt-10">
        <FAQ faqs={HOME_FAQS} />
      </div>

      {/* Disclaimer */}
      <section aria-label="Disclaimer" className="mt-10 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-amber-800">
          <ShieldCheck className="h-5 w-5" aria-hidden /> Please Note
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-800">
          Lottery Sambad is an independent information website and is not affiliated with any government lottery
          department. We do not sell tickets. Results shown here are for information only and may be updated if
          the official source issues a correction — the official result sheet or gazette is always the final
          authority. Lottery can be addictive; play responsibly and only within the law of your state. If gambling
          is affecting you or your family, please seek help — see our{" "}
          <Link href="/responsible-lottery-information" className="font-semibold underline">
            responsible lottery information
          </Link>{" "}
          page.
        </p>
      </section>
    </div>
  );
}
