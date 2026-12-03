import Link from "next/link";
import { Ticket } from "lucide-react";
import { NAV_LINKS } from "./site-nav";

const RESULT_LINKS = [
  { label: "Today Result", href: "/lottery-sambad-result-today" },
  { label: "1 PM Result", href: "/lottery-sambad-1-pm-result" },
  { label: "6 PM Result", href: "/lottery-sambad-6-pm-result" },
  { label: "8 PM Result", href: "/lottery-sambad-8-pm-result" },
  { label: "Old Results", href: "/old-lottery-sambad-result" },
  { label: "Result Chart", href: "/lottery-sambad-chart" },
  { label: "Previous Results", href: "/previous-lottery-sambad-results" },
];

const INFO_LINKS = [
  { label: "Lottery Information", href: "/lottery-information" },
  { label: "How to Check Results", href: "/how-to-check-lottery-sambad-results" },
  { label: "How Prize Claims Work", href: "/how-lottery-prize-claims-work" },
  { label: "Dear Lottery Result Today", href: "/dear-lottery-result-today" },
  { label: "Nagaland State Lottery", href: "/nagaland-state-lottery-results" },
  { label: "Sikkim State Lottery", href: "/sikkim-state-lottery-results" },
  { label: "Result Verification Policy", href: "/result-verification-policy" },
];

const POLICY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Editorial Policy", href: "/editorial-policy" },
  { label: "Sources & Corrections", href: "/sources-and-corrections" },
  { label: "Responsible Lottery Information", href: "/responsible-lottery-information" },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-12 border-t border-slate-200 bg-navy-50">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 no-underline">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white">
                <Ticket className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-lg font-extrabold text-navy">Lottery Sambad</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Fast, verified Dear Lottery results for the 1 PM, 6 PM and 8 PM draws, with old results, monthly
              charts and clear guidance on checking and claiming prizes.
            </p>
          </div>
          <nav aria-label="Results">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-navy">Results</h3>
            <ul className="space-y-2 text-sm">
              {RESULT_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-slate-600 no-underline hover:text-navy hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Information">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-navy">Information</h3>
            <ul className="space-y-2 text-sm">
              {INFO_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-slate-600 no-underline hover:text-navy hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="About and policies">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-navy">About &amp; Policies</h3>
            <ul className="space-y-2 text-sm">
              {POLICY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-slate-600 no-underline hover:text-navy hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-600">
          <p>
            <strong className="text-navy">Disclaimer:</strong> Lottery Sambad is an independent information
            website. It is not affiliated with any government lottery department and does not sell tickets. Results
            published here are for information only; always verify a winning number against the official result
            sheet or gazette before making any claim.
          </p>
          <p className="mt-3">
            © {year} Lottery Sambad. All rights reserved. ·{" "}
            <Link href="/" className="text-navy no-underline hover:underline">
              Home
            </Link>{" "}
            ·{" "}
            <Link href="/lottery-sambad-result-today" className="text-navy no-underline hover:underline">
              Today&apos;s Result
            </Link>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Quick links:{" "}
            {NAV_LINKS.map((l, i) => (
              <span key={l.href}>
                {i > 0 && " · "}
                <Link href={l.href} className="text-slate-500 no-underline hover:underline">
                  {l.label}
                </Link>
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
