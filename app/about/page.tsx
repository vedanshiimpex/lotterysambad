import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import InfoPage from "@/components/InfoPage";

export const metadata: Metadata = pageMeta({
  title: "About Us – Lottery Sambad Results Portal",
  description:
    "About Lottery Sambad: an independent information portal publishing verified Dear Lottery 1 PM, 6 PM and 8 PM results, old results and monthly charts — no ticket sales, no affiliation with any lottery department.",
  path: "/about",
  keywords: ["About Lottery Sambad", "Lottery Sambad About"],
});

export default function AboutPage() {
  return (
    <InfoPage
      title="About Us"
      intro="Lottery Sambad is an independent information website. We publish the daily Dear Lottery results — 1 PM, 6 PM and 8 PM — along with old results, monthly charts and plain-language guides, so that anyone with a ticket can check a result quickly and trust what they see."
      crumbs={[{ name: "Home", path: "/" }, { name: "About Us" }]}
      sections={[
        {
          heading: "What we do",
          body: (
            <p>
              Every day we publish the results of the three Dear Lottery draws: Dear Morning (1 PM, Nagaland),
              Dear Evening (6 PM, Sikkim) and Dear Night (8 PM, Nagaland). Each result is published only after
              the official result sheet is released, and only after our team has checked the numbers against
              that sheet. We also keep a searchable archive of past results, a monthly first-prize chart, and
              guides that explain how to check a result and how prize claims work.
            </p>
          ),
        },
        {
          heading: "What we do not do",
          body: (
            <>
              <p>
                We do not sell lottery tickets, take bets, run draws or decide winners. We are not affiliated
                with the Nagaland or Sikkim lottery departments, or with any government body. We do not ask
                visitors for money, bank details or ticket numbers, and we never publish a result before the
                official announcement. If a card on this website says “Result Awaited”, it means the official
                sheet has not been released yet — not that the result is being hidden.
              </p>
              <p>
                Our income, where it exists, comes from advertising shown on the site. Advertising does not
                influence which results we publish or how we verify them.
              </p>
            </>
          ),
        },
        {
          heading: "How we work",
          body: (
            <p>
              Results are fetched from the official publications, checked by a second pair of eyes, and then
              published with the date, draw time and source noted on the page. Corrections are published openly:
              if a number we printed is wrong, we fix it and say so on our{" "}
              <Link href="/sources-and-corrections" className="text-navy underline">
                sources and corrections
              </Link>{" "}
              page. The full process is described in our{" "}
              <Link href="/result-verification-policy" className="text-navy underline">
                result verification policy
              </Link>{" "}
              and our{" "}
              <Link href="/editorial-policy" className="text-navy underline">
                editorial policy
              </Link>
              .
            </p>
          ),
        },
        {
          heading: "Contact",
          body: (
            <p>
              If you spot an error, cannot find a result, or have a question about the website, please use the{" "}
              <Link href="/contact" className="text-navy underline">
                contact page
              </Link>
              . We read every message, and corrections supported by an official source are acted on promptly.
            </p>
          ),
        },
      ]}
      related={[
        { label: "Result verification policy", href: "/result-verification-policy" },
        { label: "Editorial policy", href: "/editorial-policy" },
        { label: "Sources and corrections", href: "/sources-and-corrections" },
        { label: "Contact", href: "/contact" },
      ]}
    />
  );
}
