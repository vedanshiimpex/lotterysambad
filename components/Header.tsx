"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Ticket, X } from "lucide-react";
import ISTClock from "./ISTClock";
import { NAV_LINKS } from "./site-nav";

export default function Header() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between gap-4 py-3">
          <Link href="/" className="flex items-center gap-2 no-underline" aria-label="Lottery Sambad — home">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-white">
              <Ticket className="h-6 w-6" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block text-xl font-extrabold tracking-tight text-navy">Lottery Sambad</span>
              <span className="block text-xs font-medium text-slate-500">Dear Lottery Results · 1 PM · 6 PM · 8 PM</span>
            </span>
          </Link>

          <div className="hidden items-center gap-4 lg:flex">
            <ISTClock />
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 p-2 text-navy lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
          </button>
        </div>

        <nav className="hidden items-center gap-1 pb-3 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-semibold text-navy no-underline hover:bg-navy-50"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {open && (
          <nav className="border-t border-slate-100 pb-4 pt-2 lg:hidden" aria-label="Mobile navigation">
            <div className="mb-3 px-1">
              <ISTClock />
            </div>
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-semibold text-navy no-underline hover:bg-navy-50"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
