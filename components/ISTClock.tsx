"use client";

import * as React from "react";

function formatIST(now: Date) {
  const time = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(now);
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  return { time, date };
}

export default function ISTClock({ showDate = true }: { showDate?: boolean }) {
  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return (
      <span className="text-sm text-slate-500" aria-live="off">
        Loading IST time…
      </span>
    );
  }

  const { time, date } = formatIST(now);
  return (
    <span className="text-sm" aria-live="off">
      <span className="font-semibold tabular-nums text-navy">{time} IST</span>
      {showDate && <span className="text-slate-500"> · {date}</span>}
    </span>
  );
}
