export type AdPlacement = "header" | "in-content" | "between-sections" | "sidebar" | "footer";

/**
 * AdSense slot. Renders nothing until NEXT_PUBLIC_ADSENSE_CLIENT_ID is set —
 * never a fake ID. When configured, renders a clearly labelled placeholder
 * container (the real ad unit is wired by the site owner in the ad code).
 */
export default function AdSlot({ placement }: { placement: AdPlacement }) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  if (!clientId) return null;

  return (
    <div
      className="my-6 flex min-h-[90px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center"
      role="complementary"
      aria-label={`Advertisement (${placement})`}
      data-ad-placement={placement}
      data-ad-client={clientId}
    >
      <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Advertisement</span>
      <span className="mt-1 text-xs text-slate-400">Ad space · {placement}</span>
    </div>
  );
}
