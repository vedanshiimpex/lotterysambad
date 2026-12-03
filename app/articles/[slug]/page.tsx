import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta, breadcrumbJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdSlot from "@/components/AdSlot";

interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

interface Article {
  title: string;
  description: string;
  intro: string;
  sections: ArticleSection[];
  related: { label: string; href: string }[];
}

const ARTICLES: Record<string, Article> = {
  "how-to-check-lottery-sambad-results": {
    title: "How to Check Lottery Sambad Results",
    description:
      "A complete guide to checking Lottery Sambad results: find your draw, match your ticket number, read the prize table and verify against the official result sheet.",
    intro:
      "Checking a Lottery Sambad result is simple once you know which of the three daily draws your ticket belongs to. This guide covers the whole process — finding the right draw, matching the number, reading the prize table and verifying a win — so you never miss a prize or fall for a fake result.",
    sections: [
      {
        heading: "Know your three draws",
        paragraphs: [
          "Lottery Sambad publishes three draws a day. Dear Morning is drawn at 1:00 PM and is run by the Nagaland state lottery. Dear Evening is drawn at 6:00 PM and is run by Sikkim. Dear Night is drawn at 8:00 PM and is run by Nagaland. Each draw has its own ticket series and its own result sheet, and a ticket for one draw can never win in another.",
          "The first thing to check on your ticket is the draw name and the date. If the ticket says Dear Morning and the date is today, you need the 1 PM result for today — not the 8 PM result, and not yesterday's result.",
        ],
      },
      {
        heading: "Find the result for your date",
        paragraphs: [
          "For today, open the today's result page, which shows all three draws on one screen. For a past date, use the old results search and pick the date, or open the monthly chart and click the date in the table. Every date has its own result page, and the address contains the date in DD-MM-YYYY format.",
          "If the card for your draw says “Result Awaited”, the official sheet has not been released yet. Results normally appear within minutes of the draw time, but an official delay can hold them up. Refresh the page after a few minutes — we never publish numbers before the official announcement.",
        ],
      },
      {
        heading: "Match the number, digit by digit",
        paragraphs: [
          "The first prize number is shown in large text on the result card. Compare it with your ticket number digit by digit, including any letter prefix in the series. Every digit must match. One different digit means the ticket has not won the first prize — but keep the ticket, because the lower tiers may still apply.",
          "Next, open the complete result for the day and work through the prize table from the top: first prize, consolation prize, second prize, third, fourth and fifth. Some tiers are won by matching the full number and others by matching only the last digits, so read the sheet carefully. Many small wins are missed because players check only the first prize.",
        ],
      },
      {
        heading: "Verify against the official sheet",
        paragraphs: [
          "Before you celebrate or start a claim, confirm the number on the official result sheet or gazette. Download the PDF from the result card when it is available. The sheet must show the same draw name, draw number and date as your ticket. If this website and the official sheet ever disagree, the official sheet is correct — and we would like to know, so please report it through the contact page.",
          "Never trust a result from a forwarded message, a screenshot or a social media post. Those are easy to fake, and a fake result has cost more than one player a genuine prize — or a night of false celebration.",
        ],
      },
      {
        heading: "Keep the ticket safe",
        paragraphs: [
          "The original ticket is required for any claim, so store it flat and dry, away from sunlight, and do not write on the number area. A photocopy or a photograph is not a substitute. If you think you have won, put the ticket somewhere safe immediately and follow the claim process for your draw — the guide on how lottery prize claims work explains the documents and deadlines.",
        ],
      },
    ],
    related: [
      { label: "Today's result", href: "/lottery-sambad-result-today" },
      { label: "How lottery prize claims work", href: "/articles/how-lottery-prize-claims-work" },
      { label: "Lottery Sambad result PDF", href: "/lottery-sambad-result-pdf" },
    ],
  },
  "how-lottery-prize-claims-work": {
    title: "How Lottery Prize Claims Work",
    description:
      "What happens after a win: how to verify the result, keep the ticket safe, gather documents, submit a claim within the deadline, and how tax on winnings works.",
    intro:
      "A winning ticket is only the start. Claiming a prize means verifying the result, protecting the original ticket, gathering documents and meeting a deadline. This guide explains the process for Nagaland and Sikkim Dear Lottery prizes, step by step.",
    sections: [
      {
        heading: "Verify before anything else",
        paragraphs: [
          "Check your number against the official result sheet or gazette for your exact draw and date — not against a message or a screenshot. Confirm the draw name, the date and the full ticket number including the series letters, and note which prize tier you have won. The claim route can differ by prize size, so knowing the tier matters.",
        ],
      },
      {
        heading: "Protect the original ticket",
        paragraphs: [
          "The original ticket is the most important document in a claim. Keep it flat in a dry place, out of sunlight, and do not fold the number area, write on it or laminate it. A torn, washed or badly damaged ticket can be rejected, so treat it like cash from the moment you suspect a win. Sign the back only if the claim instructions ask for it.",
        ],
      },
      {
        heading: "Small prizes and large prizes take different routes",
        paragraphs: [
          "Small prizes are usually claimed from the authorised retailer who sold the ticket, or from a district lottery office, by showing the ticket and identity proof. Larger prizes — above the threshold printed on the ticket or announced by the organising department — must be claimed from the state lottery office or the office named on the ticket, with a filled claim form.",
          "The exact threshold and the office differ between Nagaland and Sikkim, so read the instructions printed on the back of your ticket rather than relying on what worked for someone else's win.",
        ],
      },
      {
        heading: "Documents you will usually need",
        paragraphs: [
          "Expect to be asked for the original winning ticket, a filled prize claim form, government photo identity proof such as Aadhaar, PAN card, voter ID or passport, address proof if asked, passport-size photographs, and bank account details for payment by transfer. For larger prizes a PAN card is normally required. Make copies of everything you submit and keep the receipts.",
        ],
      },
      {
        heading: "Deadlines are strict",
        paragraphs: [
          "Claims must be made within the period printed on the ticket or announced by the organising department — commonly 30 days from the draw date, though this varies. A claim made after the deadline is normally refused, even for a genuine win. Start the process the same day you confirm the win.",
        ],
      },
      {
        heading: "Tax on winnings",
        paragraphs: [
          "Lottery winnings in India are taxable. Tax is generally deducted at source on prizes above the prescribed threshold, and the winner must report the income in their tax return. The amount deducted and the threshold change with tax law, so check the current rules or ask a tax adviser before spending the prize, and keep the TDS certificate issued with the payment.",
        ],
      },
      {
        heading: "Beware of prize scams",
        paragraphs: [
          "After a big win is announced, scammers call ticket holders claiming a prize is waiting and asking for a “processing fee” or bank details to release it. Genuine lottery departments never ask for payment to release a prize. Never share photographs of a winning ticket on social media, and never pay anyone who contacts you about a prize you did not claim through the official process.",
        ],
      },
    ],
    related: [
      { label: "How to check Lottery Sambad results", href: "/articles/how-to-check-lottery-sambad-results" },
      { label: "Understanding Dear Lottery draws", href: "/articles/understanding-dear-lottery-draws" },
      { label: "Today's result", href: "/lottery-sambad-result-today" },
    ],
  },
  "understanding-dear-lottery-draws": {
    title: "Understanding Dear Lottery Draws",
    description:
      "Dear Morning, Dear Evening and Dear Night explained: draw times, organisers, prize structure, ticket series and how the three daily draws differ.",
    intro:
      "Three draws a day, two organising states, one name on everyone's lips. This guide explains the Dear Lottery draws — Dear Morning, Dear Evening and Dear Night — how they are organised, what they cost, what they pay, and how they fit together.",
    sections: [
      {
        heading: "Three draws, one brand",
        paragraphs: [
          "Dear Lottery is the brand name for the daily draws of the Nagaland and Sikkim state lotteries. The three draws are Dear Morning at 1 PM, Dear Evening at 6 PM and Dear Night at 8 PM, Indian Standard Time, every day of the week. “Lottery Sambad” is the popular name for the published results of these draws — the two names describe the same thing from different angles.",
          "Each draw is a separate event with its own ticket series, its own draw number and its own result sheet. Buying a ticket for the morning draw gives you a chance in the morning draw only.",
        ],
      },
      {
        heading: "Who runs each draw",
        paragraphs: [
          "Nagaland runs Dear Morning (1 PM) and Dear Night (8 PM). Sikkim runs Dear Evening (6 PM). Both states run their lotteries under the Lotteries (Regulation) Act and their own state lottery rules, with draws conducted in public and results recorded on an official sheet. This website republishes those results after verification; it does not run draws or sell tickets.",
        ],
      },
      {
        heading: "Tickets and prices",
        paragraphs: [
          "Dear Lottery tickets are sold by authorised retailers in states where the lottery is legal, and through authorised online sellers where permitted. Prices are modest — typically a few rupees to a few tens of rupees per ticket depending on the series — and the price is printed on the ticket. Each ticket carries a unique number within its series, and the series letters are part of the number: matching the digits without the series is not a win.",
        ],
      },
      {
        heading: "The prize structure",
        paragraphs: [
          "The advertised first prize for each draw is ₹1 Crore. Below it, the official sheet lists a consolation prize and several lower tiers — commonly second, third, fourth and fifth prizes, plus a large number of smaller wins. The exact amounts and the number of winners in each tier are printed on the sheet for that draw and can vary between series, so always read the sheet for your specific draw and date.",
        ],
      },
      {
        heading: "How a draw is conducted",
        paragraphs: [
          "Winning numbers are drawn in public under the supervision of the organising department, and the results are recorded on the official result sheet, which is then published. The sheet is the authoritative record. This website copies the numbers from the sheet, checks them a second time, and then publishes them — usually within minutes of the sheet's release. If the sheet is delayed, our result card stays on “Result Awaited” rather than showing a guessed number.",
        ],
      },
      {
        heading: "Which draw should you follow?",
        paragraphs: [
          "That depends entirely on which ticket you hold. Check the draw name on your ticket — Dear Morning, Dear Evening or Dear Night — and follow that draw's result page. There is no advantage in following a draw you did not buy a ticket for, and no draw is “luckier” than the others: each is an independent random draw with the same structure.",
        ],
      },
    ],
    related: [
      { label: "How to check Lottery Sambad results", href: "/articles/how-to-check-lottery-sambad-results" },
      { label: "How lottery prize claims work", href: "/articles/how-lottery-prize-claims-work" },
      { label: "Lottery information", href: "/lottery-information" },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(ARTICLES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = ARTICLES[params.slug];
  if (!article) return pageMeta({ title: "Article Not Found | Lottery Sambad", description: "The requested article could not be found.", path: "/articles" });
  return pageMeta({ title: `${article.title} | Lottery Sambad`, description: article.description, path: `/articles/${params.slug}` });
}

export default function ArticlePage({ params }: { params: { slug: string } }) {
  const article = ARTICLES[params.slug];
  if (!article) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    author: { "@type": "Organization", name: "Lottery Sambad Editorial Team", url: SITE_URL },
    publisher: { "@type": "Organization", name: "Lottery Sambad", url: SITE_URL },
    datePublished: "2026-12-04",
    dateModified: "2026-12-04",
    inLanguage: "en-IN",
    mainEntityOfPage: `${SITE_URL}/articles/${params.slug}`,
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Articles", path: "/articles/how-to-check-lottery-sambad-results" },
              { name: article.title, path: `/articles/${params.slug}` },
            ])
          ),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: article.title }]} />

      <article className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy md:text-4xl">{article.title}</h1>
        <p className="mt-3 text-sm text-slate-500">
          By <span className="font-semibold text-navy">Lottery Sambad Editorial Team</span> · Published 4 December
          2026 · Lottery Sambad Guides
        </p>
        <p className="mt-4 text-lg leading-relaxed text-slate-700">{article.intro}</p>

        <AdSlot placement="in-content" />

        <div className="prose-lottery mt-6">
          {article.sections.map((s, i) => (
            <section key={i}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-slate-200 bg-navy-50 p-5">
          <h2 className="mb-3 text-lg font-bold text-navy">Related pages</h2>
          <ul className="space-y-2">
            {article.related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="font-medium text-navy no-underline hover:underline">
                  {r.label} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
}
