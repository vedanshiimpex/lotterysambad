# Automation — How Lottery Sambad Results Are Fetched

This document explains the automated result pipeline: what runs, when,
what happens when something goes wrong, and how a human verifies results.

## The golden rule

**Never fabricate lottery numbers.** The pipeline only ever republishes
numbers that were fetched from an official state lottery publication and
passed every validation check. If anything is missing, late, or doubtful,
the site shows "Result Awaited" — that is correct behaviour, not a bug.

## Architecture (one draw, one run)

```
pg_cron (primary) or a Cloudflare Workers Cron Trigger (alternative)
  → GET /api/cron/fetch-results?draw=1pm|6pm|8pm[&date=YYYY-MM-DD]
      (app/api/cron/fetch-results/route.ts — auth check, then forwards)
  → Supabase Edge Function fetch-results
      (supabase/functions/fetch-results/index.ts — Deno)
      1. Resolve the source from its embedded config
         (mirror of supabase/config/sources.json)
      2. If the source is disabled/unconfigured → log 'skipped',
         return { ok: false, reason: 'source_not_configured' }
      3. Fetch the official PDF (3 attempts, exponential backoff)
      4. Extract text (built-in naive extractor, or PDF_PARSER_URL service)
      5. Validate: draw date matches, draw name matches, first prize
         matches /^[0-9]{5}[A-Z]$/ (5 digits + series letter), prize
         table is a well-shaped array, no conflicting published row
      6. Success → upsert results row as status='published' with
         published_at + verified_at. Any failure → upsert as
         status='pending_verification' (or 'failed' on fetch failure)
         with source_url + last_checked_at, and log the reason.
      7. Every run writes one row to automation_logs.
  → public.results (UNIQUE(draw_id, draw_date) — duplicates impossible)
  → Site reads only rows with status='published' (RLS enforced).
```

## Schedule

Each draw is checked three times: shortly after the draw, then twice
more in case the official publication is late. All times are IST
(Asia/Kolkata, UTC+5:30); schedulers below use UTC.

| Draw | Draw time (IST) | Check 1 | Check 2 | Check 3 |
|------|----------------|---------|---------|---------|
| Dear Morning (1 PM, Nagaland) | 13:00 | 13:20 IST = **07:50 UTC** | 13:45 IST = **08:15 UTC** | 14:15 IST = **08:45 UTC** |
| Dear Evening (6 PM, Sikkim) | 18:00 | 18:20 IST = **12:50 UTC** | 18:45 IST = **13:15 UTC** | 19:15 IST = **13:45 UTC** |
| Dear Night (8 PM, Nagaland) | 20:00 | 20:20 IST = **14:50 UTC** | 20:45 IST = **15:15 UTC** | 21:15 IST = **15:45 UTC** |

These nine times are the nine cron expressions to configure in pg_cron
(or in a Cloudflare Workers Cron Trigger — see below). Hosting is
Cloudflare Pages (free); there is no `vercel.json` in this repo.

Note: India does not observe daylight saving, so IST is UTC+5:30 all
year and these UTC times never shift.

## Scheduler options — pg_cron (primary) vs Cloudflare Workers Cron (alternative)

Pick **one** scheduler as primary; running both would double-fetch
(harmless — the duplicate check makes re-runs idempotent — but noisy).

### Option A — pg_cron (inside Supabase) — PRIMARY, recommended

Schedule the Edge Function directly from Postgres. Requires the `pg_cron` and `pg_net` extensions (enable in Supabase dashboard → Database → Extensions) and the Edge Function URL plus the anon/service key stored as a vault secret. This is free on the Supabase free tier and independent of hosting, so it keeps working on Cloudflare Pages. See the SQL in Option B below (now the primary path).

### Option B — Cloudflare Workers Cron Trigger — alternative, also free

A tiny scheduled Worker (Workers free tier: 100,000 requests/day) can call the Supabase Edge Function on the same nine UTC times. Create a Worker with a Cron Trigger for each time (Workers dashboard → Triggers → Cron Triggers, e.g. `50 7 * * *`), whose fetch handler does:

```js
export default {
  async scheduled(event, env, ctx) {
    const draw = event.cron.startsWith("50 7") || event.cron.startsWith("15 8") || event.cron.startsWith("45 8") ? "1pm"
      : event.cron.startsWith("50 12") || event.cron.startsWith("15 13") || event.cron.startsWith("45 13") ? "6pm" : "8pm";
    await fetch(`${env.SUPABASE_URL}/functions/v1/fetch-results?draw=${draw}`, {
      headers: { apikey: env.SUPABASE_ANON_KEY, "x-cron-secret": env.CRON_SECRET },
    });
  },
};
```

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `CRON_SECRET` as Worker secrets. (Simpler still: one trigger per draw-time group, or just use pg_cron and skip this entirely.)

### pg_cron SQL (primary scheduler)

Schedule the Edge Function directly from
Postgres. Requires the `pg_cron` and `pg_net` extensions (enable in
Supabase dashboard → Database → Extensions) and the Edge Function URL
plus the anon/service key stored as a vault secret. Example:

```sql
-- Enable extensions first (Supabase dashboard → Database → Extensions):
--   pg_cron, pg_net

-- 1 PM draw checks (07:50, 08:15, 08:45 UTC)
select cron.schedule(
  'fetch-results-1pm-1',
  '50 7 * * *',
  $$
  select net.http_get(
    url := 'https://<project-ref>.supabase.co/functions/v1/fetch-results?draw=1pm',
    headers := jsonb_build_object(
      'apikey', '<anon-key>',
      'x-cron-secret', '<CRON_SECRET>'
    )
  );
  $$
);
select cron.schedule('fetch-results-1pm-2', '15 8 * * *',
  $$ select net.http_get(url := 'https://<project-ref>.supabase.co/functions/v1/fetch-results?draw=1pm',
       headers := jsonb_build_object('apikey', '<anon-key>', 'x-cron-secret', '<CRON_SECRET>')); $$);
select cron.schedule('fetch-results-1pm-3', '45 8 * * *',
  $$ select net.http_get(url := 'https://<project-ref>.supabase.co/functions/v1/fetch-results?draw=1pm',
       headers := jsonb_build_object('apikey', '<anon-key>', 'x-cron-secret', '<CRON_SECRET>')); $$);

-- 6 PM draw checks (12:50, 13:15, 13:45 UTC) — same pattern, draw=6pm
-- 8 PM draw checks (14:50, 15:15, 15:45 UTC) — same pattern, draw=8pm

-- List / remove jobs:
--   select * from cron.job;
--   select cron.unschedule('fetch-results-1pm-1');
```

Replace `<project-ref>`, `<anon-key>`, and `<CRON_SECRET>` with real
values — preferably via `vault.create_secret()` and
`current_setting()` lookups rather than literals in the SQL. Never
commit these values.

## Retries and error handling

- **Official-source fetch**: 3 attempts inside the Edge Function with
  exponential backoff (1s → 2s → 4s), 30s timeout per attempt. After
  the third failure the run logs `failed` and the result row (if any)
  is marked `failed` with `last_checked_at` set. The next scheduled
  check retries automatically.
- **Validation failure** (wrong date, wrong draw name, bad first-prize
  format, unparseable PDF): the row is upserted as
  `pending_verification` and the run logs `failed_validation`. Nothing
  is published. A human must review it (see below).
- **Conflict** (a published row already exists with a *different*
  first prize): the published row is left untouched, the row is moved
  to `pending_verification`, and the run logs `pending_verification`.
  A human decides which value is correct.
- **Identical re-run** (published row already matches the fetched
  number): logged as `success` / `already_published`, no change.
- **Source not configured** (disabled source or no `urlTemplate`):
  logged as `skipped`, HTTP 200 with
  `{ ok: false, reason: 'source_not_configured' }`. This is the
  expected state until the official PDF URL pattern is confirmed —
  see "Enabling a source" below.
- **Logging**: every run writes one row to `automation_logs`
  (`job_name`, `draw_slug`, `draw_date`, `status`, `message`,
  `source_url`, `created_at`). The Edge Function's own stdout/stderr
  also appears in Supabase → Edge Functions → Logs.

## Monitoring

Check daily, at least until the pipeline has run cleanly for a week:

```sql
-- Today's runs, newest first
select draw_slug, draw_date, status, message, created_at
from automation_logs
where draw_date = current_date
order by created_at desc;

-- Rows waiting for a human
select draw_id, draw_date, status, source_url, last_checked_at
from results
where status in ('pending_verification', 'failed')
order by draw_date desc, draw_id;

-- Anything skipped (source not configured) in the last 7 days
select draw_slug, draw_date, message, created_at
from automation_logs
where status = 'skipped' and created_at >= now() - interval '7 days'
order by created_at desc;
```

Alert on: any `failed` status, any row stuck in `pending_verification`
for more than 2 hours after its draw, or a whole day with no `success`
rows.

## Manual verification flow

When a row is `pending_verification` (or a visitor reports a wrong
number), an admin does this:

1. Open the `source_url` stored on the result row (or in the matching
   `automation_logs` row) — the official PDF/page the numbers came from.
2. Compare the official sheet with the row: draw name, draw date, and
   first-prize number (5 digits + series letter).
3. If the official sheet confirms a number, update the row in the
   Supabase dashboard (Table Editor → `results`) or via SQL:
   ```sql
   update results
   set first_prize = '<verified number>',   -- e.g. '12345A'
       first_prize_amount = '₹1 Crore',
       status = 'published',
       source_url = '<official pdf url>',
       sheet_pdf_url = '<official pdf url>',
       published_at = now(),
       verified_at = now()
   where draw_id = '<draw id>' and draw_date = '<YYYY-MM-DD>';
   ```
4. Record the decision in `audit_logs`:
   ```sql
   insert into audit_logs (actor, action, table_name, record_id, details)
   values ('admin@example.com', 'results.manual_verify', 'results',
           '<draw id>/<YYYY-MM-DD>',
           '{"first_prize": "<verified number>", "source_url": "<official pdf url>"}'::jsonb);
   ```
5. If the official sheet does **not** support the fetched number, set
   the row to `failed` (or delete it — the site will show "Result
   Awaited") and note the reason in `audit_logs`.
6. If a *published* number turns out to be wrong, correct it the same
   way and leave the audit trail — never silently edit a published row.

Manual spot-checks (no cron involved): an admin can trigger one draw
manually with curl (needs `CRON_SECRET`):

```bash
curl -H "x-cron-secret: $CRON_SECRET" \
  "https://<project-ref>.supabase.co/functions/v1/fetch-results?draw=1pm&date=2026-12-04"
```

## Enabling a source / adding a new source

1. **Confirm the official site in a browser.** Open the state lottery
   department's site, find the daily result PDF link, and confirm the
   URL pattern (e.g. whether the date appears as DDMMYYYY in the
   filename). Check the site's robots.txt and terms: only fetch what
   the official publication makes available.
2. **Do NOT add unofficial sites.** Aggregators, mirrors, and scraped
   copies are not sources. If the official site cannot be confirmed,
   the draw stays `awaited` — that is the correct outcome.
3. **Update `supabase/config/sources.json`**: set `enabled: true` and
   fill in `urlTemplate` using placeholders `{YYYY}`, `{MM}`, `{DD}`,
   `{DDMMYYYY}`, `{YYYYMMDD}`.
4. **Mirror the change** in `supabase/functions/fetch-results/index.ts`
   (the `CONFIG` constant) — Edge Functions cannot read repo files.
5. **Redeploy the function**: `supabase functions deploy fetch-results`.
6. **Test manually** with curl (above) for today's draw, then check
   `automation_logs` and the `results` row before the next scheduled run.
7. **Sikkim (6 PM) specifically**: its `baseUrl` in the config is a
   placeholder marked TO VERIFY. Do not enable it until the official
   Sikkim publication URL has been confirmed in a browser.

## PDF parsing — current limits

The Edge Function's built-in extractor is a naive, best-effort pass
over PDF content streams. It handles simple text-based result sheets
and fails cleanly (→ `pending_verification`) on scanned/image PDFs.
For production reliability, deploy a small parser service (pdf-parse,
pdf.js, or an OCR pipeline) and set its URL as the `PDF_PARSER_URL`
Edge Function secret; the function POSTs the PDF there and uses the
returned `{ "text": "..." }`. Until then, expect image-based sheets to
need manual verification — that is by design.
