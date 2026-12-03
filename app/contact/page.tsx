import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";
import ContactForm from "./ContactForm";

export const metadata: Metadata = pageMeta({
  title: "Contact Us – Lottery Sambad",
  description:
    "Contact Lottery Sambad: report a result error, ask about a missing result, or send feedback about the website. We reply by email.",
  path: "/contact",
  keywords: ["Contact Lottery Sambad", "Lottery Sambad Contact"],
});

export default function ContactPage() {
  return (
    <div>
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Contact" }]} />
      <h1 className="text-3xl font-extrabold tracking-tight text-navy md:text-4xl">Contact Us</h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">
        Use this form to report a result that looks wrong, ask about a result you cannot find, or send feedback
        about the website. If you are reporting an error, please include the draw, the date and a link to the
        official result sheet if you have one — corrections supported by an official source are fixed promptly.
      </p>
      <p className="mt-3 max-w-3xl text-sm text-slate-600">
        Please note: we are an information website, not a lottery department. We cannot sell tickets, pay
        prizes, or answer questions about a prize claim on behalf of the Nagaland or Sikkim lottery departments.
        For claims, follow the process in our{" "}
        <Link href="/how-lottery-prize-claims-work" className="text-navy underline">
          prize claims guide
        </Link>{" "}
        and contact the office named on your ticket.
      </p>
      <ContactForm />
    </div>
  );
}
