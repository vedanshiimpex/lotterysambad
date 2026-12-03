"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./utils";

export interface AccordionItem {
  title: string;
  content: React.ReactNode;
}

export function Accordion({
  items,
  className,
  defaultOpenIndex = 0,
}: {
  items: AccordionItem[];
  className?: string;
  defaultOpenIndex?: number | null;
}) {
  const [openIndex, setOpenIndex] = React.useState<number | null>(defaultOpenIndex);

  return (
    <div className={cn("divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white", className)}>
      {items.map((item, i) => {
        const open = openIndex === i;
        return (
          <div key={i}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`accordion-panel-${i}`}
                id={`accordion-button-${i}`}
                onClick={() => setOpenIndex(open ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-navy hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy"
              >
                <span>{item.title}</span>
                <ChevronDown className={cn("h-5 w-5 shrink-0 text-slate-500 transition-transform", open && "rotate-180")} aria-hidden />
              </button>
            </h3>
            <div
              id={`accordion-panel-${i}`}
              role="region"
              aria-labelledby={`accordion-button-${i}`}
              hidden={!open}
              className="px-5 pb-5 text-slate-700"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
