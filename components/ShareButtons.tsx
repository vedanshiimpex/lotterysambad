"use client";

import * as React from "react";
import { MessageCircle, Send, Twitter } from "lucide-react";

export default function ShareButtons({ title }: { title: string }) {
  const [url, setUrl] = React.useState("");

  React.useEffect(() => {
    setUrl(window.location.href);
  }, []);

  if (!url) return null;

  const text = encodeURIComponent(`${title} — Lottery Sambad`);
  const encodedUrl = encodeURIComponent(url);

  const links = [
    {
      label: "Share on WhatsApp",
      href: `https://wa.me/?text=${text}%20${encodedUrl}`,
      icon: <MessageCircle className="h-4 w-4" aria-hidden />,
    },
    {
      label: "Share on Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${text}`,
      icon: <Send className="h-4 w-4" aria-hidden />,
    },
    {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${text}`,
      icon: <Twitter className="h-4 w-4" aria-hidden />,
    },
  ];

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold text-navy">Share this result:</span>
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-navy no-underline hover:bg-navy-50"
          aria-label={l.label}
        >
          {l.icon}
          {l.label.replace("Share on ", "")}
        </a>
      ))}
    </div>
  );
}
