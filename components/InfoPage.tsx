import type { ReactNode } from "react";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import FAQ, { type FaqItem } from "@/components/FAQ";
import AdSlot from "@/components/AdSlot";

export interface InfoSection {
  heading?: string;
  body: ReactNode;
}

export default function InfoPage({
  title,
  intro,
  crumbs,
  sections,
  faqs,
  related,
}: {
  title: string;
  intro: string;
  crumbs: { name: string; path?: string }[];
  sections: InfoSection[];
  faqs?: FaqItem[];
  related?: { label: string; href: string }[];
}) {
  return (
    <div>
      <Breadcrumbs items={crumbs} />
      <h1 className="text-3xl font-extrabold tracking-tight text-navy md:text-4xl">{title}</h1>
      <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-600">{intro}</p>
      <AdSlot placement="in-content" />
      <div className="prose-lottery mt-6 max-w-3xl">
        {sections.map((s, i) => (
          <section key={i}>
            {s.heading && <h2>{s.heading}</h2>}
            {s.body}
          </section>
        ))}
      </div>
      {related && related.length > 0 && (
        <div className="mt-8 rounded-xl border border-slate-200 bg-navy-50 p-5">
          <h2 className="mb-3 text-lg font-bold text-navy">Related pages</h2>
          <ul className="space-y-2">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="font-medium text-navy no-underline hover:underline">
                  {r.label} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {faqs && faqs.length > 0 && (
        <div className="mt-10">
          <FAQ faqs={faqs} />
        </div>
      )}
    </div>
  );
}
