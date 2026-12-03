import { NextResponse } from "next/server";
import { getTodayResults } from "@/lib/results";
import { addDaysISO, todayIST } from "@/lib/dates";

export const dynamic = "force-dynamic";;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const daysParam = Number(searchParams.get("days") ?? "7");
  const days = Number.isFinite(daysParam) ? Math.min(Math.max(daysParam, 1), 120) : 7;
  const end = todayIST();

  const out: { date: string; results: { draw_slug: string; draw_name: string; first_prize: string | null; status: string }[] }[] = [];
  for (let i = 0; i < days; i++) {
    const iso = addDaysISO(end, -i);
    const results = await getTodayResults(iso);
    out.push({
      date: iso,
      results: results.map((r) => ({ draw_slug: r.draw_slug, draw_name: r.draw_name, first_prize: r.first_prize, status: r.status })),
    });
  }

  return NextResponse.json({ days: out });
}
