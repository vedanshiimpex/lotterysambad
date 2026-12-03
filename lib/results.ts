// Shared types + data layer for Lottery Sambad.
// Reads Supabase when env vars are present; otherwise returns an empty,
// honest "awaited" state. NEVER invents lottery numbers.
import { createClient } from "./supabase";

export type DrawSlug = "1pm" | "6pm" | "8pm";
export type ResultStatus = "awaited" | "published" | "pending_verification" | "failed";

export interface Draw {
  id: string;
  slug: DrawSlug;
  name: string;
  state: string;
  draw_time_ist: string;
  draw_time_label: string;
  first_prize_amount: string;
}

export interface PrizeTier {
  prize: string;
  amount: string;
  numbers: string[];
}

export interface LotteryResult {
  id: string;
  draw_id: string;
  draw_slug: DrawSlug;
  draw_name: string;
  draw_date: string; // YYYY-MM-DD
  first_prize: string | null;
  first_prize_amount: string | null;
  prize_table: PrizeTier[] | null;
  status: ResultStatus;
  source_url: string | null;
  sheet_image_url: string | null;
  sheet_pdf_url: string | null;
  published_at: string | null;
  updated_at: string | null;
  verified_at: string | null;
}

export const DRAWS: Draw[] = [
  { id: "dear-morning-1pm", slug: "1pm", name: "Dear Morning Lottery", state: "Nagaland", draw_time_ist: "13:00", draw_time_label: "1:00 PM", first_prize_amount: "₹1 Crore" },
  { id: "dear-evening-6pm", slug: "6pm", name: "Dear Evening Lottery", state: "Sikkim", draw_time_ist: "18:00", draw_time_label: "6:00 PM", first_prize_amount: "₹1 Crore" },
  { id: "dear-night-8pm", slug: "8pm", name: "Dear Night Lottery", state: "Nagaland", draw_time_ist: "20:00", draw_time_label: "8:00 PM", first_prize_amount: "₹1 Crore" },
];

export const DRAW_PAGES: Record<DrawSlug, string> = {
  "1pm": "/lottery-sambad-1-pm-result",
  "6pm": "/lottery-sambad-6-pm-result",
  "8pm": "/lottery-sambad-8-pm-result",
};

export function drawBySlug(slug: string): Draw | undefined {
  return DRAWS.find((d) => d.slug === slug);
}

function awaitedResult(draw: Draw, dateISO: string): LotteryResult {
  return {
    id: `awaited-${draw.slug}-${dateISO}`,
    draw_id: draw.id,
    draw_slug: draw.slug,
    draw_name: draw.name,
    draw_date: dateISO,
    first_prize: null,
    first_prize_amount: draw.first_prize_amount,
    prize_table: null,
    status: "awaited",
    source_url: null,
    sheet_image_url: null,
    sheet_pdf_url: null,
    published_at: null,
    updated_at: null,
    verified_at: null,
  };
}

function mapRow(row: Record<string, unknown>, draw: Draw): LotteryResult {
  return {
    id: String(row.id),
    draw_id: String(row.draw_id ?? draw.id),
    draw_slug: draw.slug,
    draw_name: draw.name,
    draw_date: String(row.draw_date),
    first_prize: (row.first_prize as string | null) ?? null,
    first_prize_amount: (row.first_prize_amount as string | null) ?? draw.first_prize_amount,
    prize_table: (row.prize_table as PrizeTier[] | null) ?? null,
    status: (row.status as ResultStatus) ?? "awaited",
    source_url: (row.source_url as string | null) ?? null,
    sheet_image_url: (row.sheet_image_url as string | null) ?? null,
    sheet_pdf_url: (row.sheet_pdf_url as string | null) ?? null,
    published_at: (row.published_at as string | null) ?? null,
    updated_at: (row.updated_at as string | null) ?? null,
    verified_at: (row.verified_at as string | null) ?? null,
  };
}

async function fetchResultsFromDb(drawDate: string, slug?: DrawSlug): Promise<LotteryResult[] | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  try {
    const supabase = createClient();
    let q = supabase.from("results").select("*").eq("draw_date", drawDate).eq("status", "published");
    if (slug) {
      const draw = drawBySlug(slug);
      if (draw) q = q.eq("draw_id", draw.id);
    }
    const { data, error } = await q;
    if (error || !data) return null;
    return data.map((row) => {
      const draw = DRAWS.find((d) => d.id === row.draw_id) ?? DRAWS[0];
      return mapRow(row as unknown as Record<string, unknown>, draw);
    });
  } catch {
    return null;
  }
}

export async function getTodayResults(dateISO: string): Promise<LotteryResult[]> {
  const fromDb = await fetchResultsFromDb(dateISO);
  if (fromDb) {
    return DRAWS.map((draw) => fromDb.find((r) => r.draw_slug === draw.slug) ?? awaitedResult(draw, dateISO));
  }
  return DRAWS.map((draw) => awaitedResult(draw, dateISO));
}

export async function getResultByDateAndDraw(dateISO: string, slug: DrawSlug): Promise<LotteryResult> {
  const draw = drawBySlug(slug) ?? DRAWS[0];
  const fromDb = await fetchResultsFromDb(dateISO, slug);
  return fromDb?.[0] ?? awaitedResult(draw, dateISO);
}

export async function getLast7Days(endISO: string): Promise<{ date: string; results: LotteryResult[] }[]> {
  const days: { date: string; results: LotteryResult[] }[] = [];
  const end = new Date(`${endISO}T00:00:00+05:30`);
  for (let i = 0; i < 7; i++) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    // IST date may differ from UTC slice near midnight; recompute via IST formatter
    const istISO = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
    days.push({ date: istISO, results: await getTodayResults(istISO) });
    void iso;
  }
  return days;
}

export interface ChartRow { date: string; "1pm": string | null; "6pm": string | null; "8pm": string | null; }

export async function getMonthlyChart(year: number, month: number): Promise<ChartRow[]> {
  // Returns one row per day of the month; first-prize cells are null ("—") unless a
  // verified published result exists in Supabase. Never invents numbers.
  const daysInMonth = new Date(year, month, 0).getDate();
  const rows: ChartRow[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    rows.push({ date: iso, "1pm": null, "6pm": null, "8pm": null });
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return rows;
  try {
    const supabase = createClient();
    const start = `${year}-${String(month).padStart(2, "0")}-01`;
    const end = `${year}-${String(month).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`;
    const { data } = await supabase.from("results").select("draw_date, draw_id, first_prize").eq("status", "published").gte("draw_date", start).lte("draw_date", end);
    for (const row of data ?? []) {
      const target = rows.find((r) => r.date === row.draw_date);
      const draw = DRAWS.find((x) => x.id === row.draw_id);
      if (target && draw) target[draw.slug] = row.first_prize as string | null;
    }
  } catch { /* fall through with empty chart */ }
  return rows;
}

export async function getPublishedResultDates(limit = 200): Promise<string[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return [];
  try {
    const supabase = createClient();
    const { data } = await supabase.from("results").select("draw_date").eq("status", "published").order("draw_date", { ascending: false }).limit(limit);
    return [...new Set((data ?? []).map((r) => r.draw_date as string))];
  } catch { return []; }
}
