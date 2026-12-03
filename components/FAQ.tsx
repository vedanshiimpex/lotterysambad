import { Accordion } from "./ui/accordion";

export interface FaqItem {
  q: string;
  a: string;
}

export default function FAQ({ faqs, title = "Frequently Asked Questions" }: { faqs: FaqItem[]; title?: string }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-4 text-2xl font-bold text-navy">{title}</h2>
      <Accordion
        items={faqs.map((f) => ({
          title: f.q,
          content: <p className="leading-relaxed">{f.a}</p>,
        }))}
      />
    </section>
  );
}
