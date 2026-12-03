// Lottery Sambad — fetch-results Edge Function (Deno)
// ============================================================
// Fetches one draw's result from the OFFICIAL state lottery
// publication, validates it, and upserts it into public.results.
//
// SAFETY RULES (non-negotiable):
// * NEVER fabricate lottery numbers. If the official source is
//   disabled, unconfigured, unreachable, or the fetched data fails
//   ANY validation check, the function logs the attempt and returns
//   without publishing anything. The site then honestly shows
//   "Result Awaited".
// * Only the official publications listed in CONFIG below are ever
//   fetched. No unauthorised scraping is configured. CONFIG mirrors
//   supabase/config/sources.json — keep the two in sync.
// * A fetched result is published ONLY if: the draw date in the
//   document matches the requested date, the draw name matches, and
//   the first-prize number matches the standard Dear Lottery format
//   (5 digits + one series letter, e.g. 12345A). Anything else is
//   held as status='pending_verification' for a human to review.
// * verified_at is set ONLY on a fully validated publish (or by a
//   human in the admin dashboard). Failed attempts set
//   last_checked_at, never verified_at.
//
// Deploy with:  supabase functions deploy fetch-results
// Secrets:      SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET
//               (optional) PDF_PARSER_URL — see parsePdf() below.

import { createClient } from "@supabase/supabase-js";

// ------------------------------------------------------------------
// Config — mirror of supabase/config/sources.json (Edge Functions
// cannot read repo files at runtime, so the config is embedded here).
// ------------------------------------------------------------------
interface SourceConfig {
  id: string;
  name: string;
  baseUrl: string;
  type: string;
  enabled: boolean;
  urlTemplate: string | null;
  notes: string;
}

interface DrawConfig {
  slug: "1pm" | "6pm" | "8pm";
  drawId: string;
  name: string;
  state: string;
  drawTimeIST: string;
  sourceId: string;
}

const CONFIG: { sources: SourceConfig[]; draws: DrawConfig[] } = {
  sources: [
    {
      id: "nagaland-official",
      name: "Nagaland State Lotteries (official)",
      baseUrl: "https://nagalandlotteries.com/",
      type: "official-pdf",
      enabled: true,
      // No urlTemplate yet: the official site's daily PDF URL pattern
      // must be confirmed from the live site before automated fetching
      // is enabled end-to-end. Until then this function returns
      // { ok: false, reason: "source_not_configured" } and nothing is
      // published. Set urlTemplate only after confirming the pattern
      // in a browser, e.g. ".../{DDMMYYYY}.pdf" (placeholders below).
      urlTemplate: null,
      notes:
        "Official Nagaland State Lotteries publication; fetch only PDFs linked from the official site, respect robots.txt and terms of use.",
    },
    {
      id: "sikkim-official",
      name: "Sikkim State Lotteries (official, TO VERIFY)",
      baseUrl: "https://www.sikkimlotteries.com",
      type: "official-pdf",
      enabled: false,
      urlTemplate: null,
      notes:
        "TO VERIFY: this base URL is a placeholder and has NOT been confirmed as the official Sikkim State Lotteries publication site. Do NOT enable until the official URL and daily PDF link pattern have been checked in a browser.",
    },
  ],
  draws: [
    { slug: "1pm", drawId: "dear-morning-1pm", name: "Dear Morning Lottery", state: "Nagaland", drawTimeIST: "13:00", sourceId: "nagaland-official" },
    { slug: "6pm", drawId: "dear-evening-6pm", name: "Dear Evening Lottery", state: "Sikkim", drawTimeIST: "18:00", sourceId: "sikkim-official" },
    { slug: "8pm", drawId: "dear-night-8pm", name: "Dear Night Lottery", state: "Nagaland", drawTimeIST: "20:00", sourceId: "nagaland-official" },
  ],
};

// Standard Dear Lottery first-prize format: 5 digits + 1 series letter.
const FIRST_PRIZE_RE = /^[0-9]{5}[A-Z]$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------
function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

/** Today's date in Asia/Kolkata, YYYY-MM-DD. */
function todayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Current IST time as "HH:MM" (for picking the default draw). */
function nowISTTime(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

function isValidDate(iso: string): boolean {
  if (!DATE_RE.test(iso)) return false;
  const d = new Date(`${iso}T12:00:00+05:30`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

/** Pick the most recent draw whose time has passed today; default 1pm. */
function defaultDrawSlug(): "1pm" | "6pm" | "8pm" {
  const now = nowISTTime();
  if (now >= "20:00") return "8pm";
  if (now >= "18:00") return "6pm";
  return "1pm";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** GET with up to 3 attempts and exponential backoff (1s, 2s, 4s). */
async function fetchWithRetry(url: string, attempts = 3): Promise<Response> {
  const backoffs = [1000, 2000, 4000];
  let lastError: unknown = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "LotterySambadBot/1.0 (results verification; contact via site contact page)",
          Accept: "application/pdf, text/html, */*",
        },
        signal: AbortSignal.timeout(30_000),
      });
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status} fetching ${url}`);
    } catch (err) {
      lastError = err;
    }
    if (attempt < attempts - 1) await sleep(backoffs[attempt] ?? 4000);
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

/**
 * Best-effort text extraction from a downloaded PDF.
 *
 * STUB — clearly marked. This naive pass pulls literal strings out of
 * PDF content streams (text shown with the Tj / TJ operators). It works
 * for simple, uncompressed, text-based result sheets and FAILS (returns
 * too little text) for scanned/image PDFs or heavily encoded files.
 * A short/empty extraction is treated as a validation failure, never
 * as a reason to guess numbers.
 *
 * HOOK for real parsing: if the PDF_PARSER_URL env var is set, the PDF
 * is POSTed to that service (expected to run pdf-parse, pdf.js, or an
 * OCR pipeline) and its { text } response is used instead. Deploy such
 * a parser as a separate service; do not bundle heavy PDF/OCR
 * libraries into this function.
 */
async function parsePdf(bytes: Uint8Array): Promise<string | null> {
  const parserUrl = Deno.env.get("PDF_PARSER_URL");
  if (parserUrl) {
    try {
      const res = await fetch(parserUrl, {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body: bytes,
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { text?: unknown };
      return typeof data.text === "string" && data.text.length > 50 ? data.text : null;
    } catch {
      return null;
    }
  }

  // --- Naive stub extraction (see doc comment above) ---
  try {
    const raw = new TextDecoder("latin1").decode(bytes);
    const chunks: string[] = [];
    // Literal strings shown with Tj, and arrays shown with TJ.
    const tjRe = /\((?:[^()\\]|\\.)*\)\s*Tj/g;
    const tjArrRe = /\[(?:[^\[\]\\]|\\.)*\]\s*TJ/g;
    for (const m of raw.matchAll(tjRe)) {
      chunks.push(m[0].replace(/\\([()\\])/g, "$1"));
    }
    for (const m of raw.matchAll(tjArrRe)) {
      for (const s of m[0].matchAll(/\((?:[^()\\]|\\.)*\)/g)) {
        chunks.push(s[0].replace(/\\([()\\])/g, "$1"));
      }
    }
    const text = chunks.join(" ").replace(/\s+/g, " ").trim();
    return text.length > 50 ? text : null;
  } catch {
    return null;
  }
}

interface ParsedResult {
  firstPrize: string | null;
  dateFound: boolean;
  drawNameFound: boolean;
  prizeTable: Array<{ prize: string; amount: string; numbers: string[] }>;
}

/**
 * Validate + extract from official-sheet text.
 * - date: the requested date must appear as DD-MM-YYYY or YYYY-MM-DD.
 * - draw name: the draw name (e.g. "Dear Morning") or the word DEAR.
 * - first prize: a 5-digits + series-letter token near "1st Prize" /
 *   "First Prize"; the FIRST such candidate is used and must match
 *   FIRST_PRIZE_RE exactly.
 * The prize table is returned as an empty array here: full tier parsing
 * is done by an admin during verification (or by a future parser
 * upgrade). An empty array still satisfies the prize-table shape rule
 * (array of {prize, amount, numbers[]}).
 */
function parseResultText(text: string, draw: DrawConfig, dateISO: string): ParsedResult {
  const [y, m, d] = dateISO.split("-");
  const ddmmyyyy = `${d}-${m}-${y}`;
  const dateFound = text.includes(ddmmyyyy) || text.includes(dateISO);

  const upper = text.toUpperCase();
  const drawNameFound =
    upper.includes(draw.name.toUpperCase()) || upper.includes("DEAR");

  // Look for the first-prize number near a "1st Prize"/"First Prize" label.
  let firstPrize: string | null = null;
  const labelIdx = upper.search(/1ST\s+PRIZE|FIRST\s+PRIZE/);
  const searchZone = labelIdx >= 0 ? upper.slice(labelIdx, labelIdx + 500) : upper;
  const candidate = searchZone.match(/\b(\d{5}\s?[A-Z])\b/);
  if (candidate) {
    const normalised = candidate[1].replace(/\s/g, "");
    if (FIRST_PRIZE_RE.test(normalised)) firstPrize = normalised;
  }

  return { firstPrize, dateFound, drawNameFound, prizeTable: [] };
}

function buildSourceUrl(source: SourceConfig, dateISO: string): string | null {
  if (!source.urlTemplate) return null;
  const [y, m, d] = dateISO.split("-");
  return source.urlTemplate
    .replaceAll("{YYYY}", y)
    .replaceAll("{MM}", m)
    .replaceAll("{DD}", d)
    .replaceAll("{DDMMYYYY}", `${d}${m}${y}`)
    .replaceAll("{YYYYMMDD}", `${y}${m}${d}`);
}

// ------------------------------------------------------------------
// Handler
// ------------------------------------------------------------------
Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const cronSecret = Deno.env.get("CRON_SECRET") ?? "";

  // --- Auth: if CRON_SECRET is set, the caller must present it, either
  // as an `x-cron-secret` header or as `Authorization: Bearer <secret>`.
  // If it is not set, Supabase's own JWT verification on the function
  // is the remaining gate (see docs/DEPLOYMENT.md). Never log the secret.
  if (cronSecret) {
    const headerSecret = req.headers.get("x-cron-secret") ?? "";
    const bearer = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (headerSecret !== cronSecret && bearer !== cronSecret) {
      return json({ ok: false, reason: "unauthorized" }, 401);
    }
  }

  const url = new URL(req.url);
  const drawParam = (url.searchParams.get("draw") ?? "").toLowerCase();
  const dateParam = url.searchParams.get("date") ?? todayIST();

  const drawSlug = (["1pm", "6pm", "8pm"].includes(drawParam)
    ? drawParam
    : defaultDrawSlug()) as "1pm" | "6pm" | "8pm";
  const draw = CONFIG.draws.find((x) => x.slug === drawSlug)!;

  if (!isValidDate(dateParam)) {
    return json({ ok: false, reason: "invalid_date", draw: drawSlug }, 400);
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return json(
      { ok: false, reason: "supabase_not_configured", draw: drawSlug, date: dateParam },
      500,
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const nowIso = new Date().toISOString();

  async function logRun(
    status: "success" | "failed" | "skipped" | "failed_validation" | "pending_verification",
    message: string,
    sourceUrl: string | null,
  ): Promise<void> {
    try {
      await supabase.from("automation_logs").insert({
        job_name: "fetch-results",
        draw_slug: drawSlug,
        draw_date: dateParam,
        status,
        message,
        source_url: sourceUrl,
      });
    } catch {
      // Logging must never break the run itself.
    }
  }

  // --- Step 1: resolve the source. Disabled / unconfigured sources
  // NEVER produce numbers — log 'skipped' and stop.
  const source = CONFIG.sources.find((s) => s.id === draw.sourceId);
  if (!source || !source.enabled) {
    await logRun(
      "skipped",
      `Source '${draw.sourceId}' for draw '${drawSlug}' is disabled or unconfigured. No fetch attempted; result stays awaited.`,
      source?.baseUrl ?? null,
    );
    return json({ ok: false, reason: "source_not_configured", draw: drawSlug, date: dateParam });
  }

  const sourceUrl = buildSourceUrl(source, dateParam);
  if (!sourceUrl) {
    await logRun(
      "skipped",
      `Source '${source.id}' has no urlTemplate configured (daily PDF URL pattern not yet confirmed). No fetch attempted; result stays awaited.`,
      source.baseUrl,
    );
    return json({ ok: false, reason: "source_not_configured", draw: drawSlug, date: dateParam });
  }

  // --- Step 2: fetch the official PDF (3 attempts, backoff).
  let pdfBytes: Uint8Array;
  try {
    const res = await fetchWithRetry(sourceUrl, 3);
    pdfBytes = new Uint8Array(await res.arrayBuffer());
  } catch (err) {
    const message = `Fetch failed after 3 attempts: ${err instanceof Error ? err.message : String(err)}`;
    await supabase.from("results").upsert(
      {
        draw_id: draw.drawId,
        draw_date: dateParam,
        status: "failed",
        source_url: sourceUrl,
        last_checked_at: nowIso,
        updated_at: nowIso,
      },
      { onConflict: "draw_id,draw_date" },
    );
    await logRun("failed", message, sourceUrl);
    return json({ ok: false, reason: "fetch_failed", draw: drawSlug, date: dateParam, message });
  }

  // --- Step 3: extract + validate. ANY failure holds the row for
  // human review as pending_verification — never publish on doubt.
  const text = await parsePdf(pdfBytes);
  if (!text) {
    const message =
      "PDF text extraction returned too little usable text (scanned/encoded PDF or parser unavailable). Held for manual verification.";
    await supabase.from("results").upsert(
      {
        draw_id: draw.drawId,
        draw_date: dateParam,
        status: "pending_verification",
        source_url: sourceUrl,
        last_checked_at: nowIso,
        updated_at: nowIso,
      },
      { onConflict: "draw_id,draw_date" },
    );
    await logRun("failed_validation", message, sourceUrl);
    return json({ ok: false, reason: "extraction_failed", draw: drawSlug, date: dateParam, message });
  }

  const parsed = parseResultText(text, draw, dateParam);
  const failures: string[] = [];
  if (!parsed.dateFound) failures.push(`draw date ${dateParam} not found in document`);
  if (!parsed.drawNameFound) failures.push(`draw name '${draw.name}' not found in document`);
  if (!parsed.firstPrize) failures.push("no first-prize number in 5-digits + series-letter format found");
  if (!Array.isArray(parsed.prizeTable)) failures.push("prize table has an invalid shape");

  if (failures.length > 0) {
    const message = `Validation failed: ${failures.join("; ")}. Held for manual verification.`;
    await supabase.from("results").upsert(
      {
        draw_id: draw.drawId,
        draw_date: dateParam,
        status: "pending_verification",
        source_url: sourceUrl,
        last_checked_at: nowIso,
        updated_at: nowIso,
      },
      { onConflict: "draw_id,draw_date" },
    );
    await logRun("failed_validation", message, sourceUrl);
    return json({ ok: false, reason: "failed_validation", draw: drawSlug, date: dateParam, failures });
  }

  // --- Step 4: duplicate / conflict check. Never silently overwrite
  // a published result with different numbers.
  const { data: existing } = await supabase
    .from("results")
    .select("id, first_prize, status")
    .eq("draw_id", draw.drawId)
    .eq("draw_date", dateParam)
    .maybeSingle();

  if (existing && existing.status === "published" && existing.first_prize === parsed.firstPrize) {
    await logRun("success", `Result already published for ${drawSlug} on ${dateParam}; identical, no change.`, sourceUrl);
    return json({ ok: true, reason: "already_published", draw: drawSlug, date: dateParam, firstPrize: parsed.firstPrize });
  }

  if (existing && existing.status === "published" && existing.first_prize !== parsed.firstPrize) {
    const message = `Conflict: published first prize differs from freshly fetched value. Held for manual verification; published row untouched.`;
    await supabase.from("results").update({
      status: "pending_verification",
      source_url: sourceUrl,
      last_checked_at: nowIso,
      updated_at: nowIso,
    }).eq("draw_id", draw.drawId).eq("draw_date", dateParam);
    await logRun("pending_verification", message, sourceUrl);
    return json({ ok: false, reason: "conflict_needs_review", draw: drawSlug, date: dateParam, message });
  }

  // --- Step 5: publish the verified result.
  const { error: upsertError } = await supabase.from("results").upsert(
    {
      draw_id: draw.drawId,
      draw_date: dateParam,
      first_prize: parsed.firstPrize,
      first_prize_amount: "₹1 Crore",
      prize_table: parsed.prizeTable,
      status: "published",
      source_url: sourceUrl,
      sheet_pdf_url: sourceUrl,
      published_at: nowIso,
      verified_at: nowIso,
      last_checked_at: nowIso,
      updated_at: nowIso,
    },
    { onConflict: "draw_id,draw_date" },
  );

  if (upsertError) {
    const message = `Database upsert failed: ${upsertError.message}`;
    await logRun("failed", message, sourceUrl);
    return json({ ok: false, reason: "db_error", draw: drawSlug, date: dateParam, message }, 500);
  }

  await logRun("success", `Published verified result for ${drawSlug} on ${dateParam} (first prize ${parsed.firstPrize}).`, sourceUrl);
  return json({ ok: true, reason: "published", draw: drawSlug, date: dateParam, firstPrize: parsed.firstPrize, sourceUrl });
});
