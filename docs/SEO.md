# SEO — Lottery Sambad

> **Scope:** This document is the single source of truth for search optimisation on the
> Lottery Sambad results portal. It covers keyword targeting, page templates,
> internal linking, structured data, publishing cadence, and Search Console
> operations. It does **not** cover paid ads (see `ADSENSE.md`) or growth
> tactics beyond search (see `GROWTH.md`).
>
> **Last updated:** 2026-12-04 IST
> **Primary keyword:** `Lottery Sambad`
> **Market:** India (English-language search first; regional languages are a
> future phase — see `GROWTH.md` §10)
> **Stack:** Next.js 14 App Router (SSR) on Cloudflare Pages (free), Tailwind, Supabase
>
> **Non-negotiable rules**
>
> 1. **Never fabricate lottery numbers.** A result is published only after it
>    has been verified against an official source (see §9).
> 2. **Never claim government affiliation.** The site is an independent
>    information portal. It is not the Nagaland State Lottery, the Sikkim State
>    Lottery, or any government body.
> 3. **Never sell tickets or bets.** No ticket sales, no betting links, no
>    gambling promotion anywhere on the site.
> 4. **Never publish a result page that pretends numbers exist when they do
>    not.** An unpublished draw shows "Result Awaited" — never placeholder,
>    guessed, or copied-from-another-day numbers.

---

## 1. Keyword map

One keyword cluster per page. No two live pages compete for the same primary
keyword. The table below is authoritative: if a new page is added, add a row
here first and check for cannibalisation before building it.

| # | Keyword | Search intent | Target URL | Page type |
|---|---------|---------------|------------|-----------|
| 1 | **Lottery Sambad** (primary) | Navigational / informational — the user wants today's results | `/` | Homepage |
| 2 | Lottery Sambad Result Today | Informational — today's results, all three draws | `/lottery-sambad-result-today` | Today hub |
| 3 | Lottery Sambad Today Result | Informational — same intent as #2, variant word order | `/lottery-sambad-result-today` | Today hub (same page; do **not** create a second page for this variant) |
| 4 | Dear Lottery Result | Informational — results for the "Dear" series of draws | `/dear-lottery-result-today` | Series hub |
| 5 | Nagaland Lottery Result | Informational — Nagaland State Lottery results (morning + night) | `/nagaland-state-lottery-results` | State hub |
| 6 | Sikkim Lottery Result | Informational — Sikkim State Lottery results (evening) | `/sikkim-state-lottery-results` | State hub |
| 7 | Lottery Sambad 1 PM | Informational — the 1 PM draw specifically | `/lottery-sambad-1-pm-result` | Draw hub |
| 8 | Lottery Sambad 6 PM | Informational — the 6 PM draw specifically | `/lottery-sambad-6-pm-result` | Draw hub |
| 9 | Lottery Sambad 8 PM | Informational — the 8 PM draw specifically | `/lottery-sambad-8-pm-result` | Draw hub |
| 10 | Lottery Sambad Old Result | Informational — past results / archive lookup | `/old-lottery-sambad-result` | Archive hub |
| 11 | Lottery Sambad Chart | Informational — monthly chart / number history | `/lottery-sambad-chart` | Chart |

### Supporting / long-tail keywords (no dedicated pages)

These are answered inside the pages above, in FAQ sections, body copy, or
archive listings — **not** by creating thin new pages:

- `Lottery Sambad result today 1 PM / 6 PM / 8 PM` → answered on `/` and on
  the matching draw hub, and on the dated page for that day.
- `Lottery Sambad result today live` → answered on `/` (live status block:
  "Result Awaited" / "Published at HH:MM IST").
- `Dear Morning / Dear Evening / Dear Night result` → answered on the
  matching draw hub and state hub.
- `Nagaland Dear Morning 1 PM result`, `Sikkim Dear Evening 6 PM result`,
  `Nagaland Dear Night 8 PM result` → answered on the matching draw hub.
- `Lottery Sambad result [date]` (e.g. "4 December 2026") → answered on the
  dated page `/lottery-sambad-result-DD-MM-YYYY`.
- `Lottery Sambad first prize`, `Lottery Sambad 1 crore` → answered in the
  FAQ and in the prize-structure section on draw hubs (first prize ₹1 Crore).
- `How to check Lottery Sambad result`, `How to claim Lottery Sambad prize` →
  answered in FAQ / informational articles (see §7).

### Dated result pages

Every calendar day gets one dated page, which is the canonical home for that
day's three draws:

```
/lottery-sambad-result-DD-MM-YYYY
```

Example: `/lottery-sambad-result-04-12-2026` for 4 December 2026.

- The dated page is the **only** page that carries the full result tables for
  that day. The homepage and the Today hub summarise/link to it; they do not
  duplicate the full tables.
- Dated pages are permanent and never deleted. They are the archive.
- A dated page for a **future** date must never be created or indexed.
- A dated page for today **before** any draw is published still exists, but
  shows "Result Awaited" for unpublished draws (see §8, Pitfall 1).

---

## 2. Title and meta description patterns

### Rules for all pages

- Title: **50–60 characters** where possible; never exceed ~65 characters
  (longer titles get truncated in search results).
- Meta description: **140–160 characters**; a complete sentence, no keyword
  stuffing, no ALL CAPS, no "100% guaranteed" style claims.
- Every page has a **unique** title and meta description. Duplicate titles
  across draw pages are a known failure mode (see §8, Pitfall 2) — the
  draw/time and/or date must always differ.
- The date in a title/meta is the **draw date in IST**, written in full
  (e.g. "4 December 2026"), never in a bare numeric form in the title.
- The H1 is not the title tag. The H1 may be longer and more descriptive;
  the title tag is the search-facing headline.
- Do not put a prize amount in a title unless it is the verified, standing
  first prize (₹1 Crore). Do not invent prize amounts for individual draws.

### Homepage — exact title and meta description

These are fixed. Do not paraphrase them in code; copy them verbatim.

- **Title (exact):**

  ```
  Lottery Sambad Result Today – 1 PM, 6 PM & 8 PM Results
  ```

- **Meta description (exact):**

  ```
  Check Lottery Sambad result today for the 1 PM, 6 PM and 8 PM draws — Nagaland Dear Morning, Sikkim Dear Evening and Nagaland Dear Night, with first prize ₹1 Crore. Verified against official sources.
  ```

- **H1:** `Lottery Sambad Result Today`
- **Canonical:** `https://<domain>/` (replace `<domain>` with the production
  domain; the canonical must be the production URL, never a preview/pages.dev
  deployment URL).

### Today hub — `/lottery-sambad-result-today`

- **Title:** `Lottery Sambad Result Today – [D Month YYYY] | 1 PM, 6 PM, 8 PM`
  - Example: `Lottery Sambad Result Today – 4 December 2026 | 1 PM, 6 PM, 8 PM`
- **Meta description:** `Lottery Sambad result today, [D Month YYYY]: Dear Morning 1 PM, Dear Evening 6 PM and Dear Night 8 PM results, first prize ₹1 Crore. Check the verified winning numbers here.`
- **H1:** `Lottery Sambad Result Today – [D Month YYYY]`
- **Note:** The Today hub and the homepage target overlapping intent. They
  are kept distinct by role: the homepage is the evergreen brand/entry page;
  the Today hub is the date-specific page that updates through the day. The
  Today hub links prominently to today's dated page, and the dated page is
  the canonical record for that day. Do not let the two pages carry identical
  body copy.

### Draw hubs (evergreen) — `/lottery-sambad-1-pm-result`, `/lottery-sambad-6-pm-result`, `/lottery-sambad-8-pm-result`

| Draw hub | Title pattern | Meta description pattern | H1 pattern |
|----------|---------------|--------------------------|------------|
| 1 PM | `Lottery Sambad 1 PM Result Today – Dear Morning [D Month YYYY]` | `Lottery Sambad 1 PM result today, [D Month YYYY]: Nagaland Dear Morning winning numbers, first prize ₹1 Crore. Verified against the official result.` | `Lottery Sambad 1 PM Result` |
| 6 PM | `Lottery Sambad 6 PM Result Today – Dear Evening [D Month YYYY]` | `Lottery Sambad 6 PM result today, [D Month YYYY]: Sikkim Dear Evening winning numbers, first prize ₹1 Crore. Verified against the official result.` | `Lottery Sambad 6 PM Result` |
| 8 PM | `Lottery Sambad 8 PM Result Today – Dear Night [D Month YYYY]` | `Lottery Sambad 8 PM result today, [D Month YYYY]: Nagaland Dear Night winning numbers, first prize ₹1 Crore. Verified against the official result.` | `Lottery Sambad 8 PM Result` |

- The draw hub shows the **latest** result for that draw plus links to the
  last 7 dated pages for that draw. It is not a duplicate of the dated page.
- The draw name and time must appear in every draw-hub title — that is what
  distinguishes the three pages from each other in search results.

### State hubs — `/nagaland-state-lottery-results`, `/sikkim-state-lottery-results`

| State hub | Title pattern | Meta description pattern | H1 pattern |
|-----------|---------------|--------------------------|------------|
| Nagaland | `Nagaland Lottery Result Today – Dear Morning & Dear Night` | `Nagaland Lottery result today: Dear Morning 1 PM and Dear Night 8 PM winning numbers, first prize ₹1 Crore. Verified against official sources.` | `Nagaland Lottery Result` |
| Sikkim | `Sikkim Lottery Result Today – Dear Evening 6 PM` | `Sikkim Lottery result today: Dear Evening 6 PM winning numbers, first prize ₹1 Crore. Verified against official sources.` | `Sikkim Lottery Result` |

- State hubs explain which draws belong to that state, link to the relevant
  draw hubs and dated pages, and carry the state-specific FAQ.
- Do not claim the site is operated by the state lottery on these pages.

### Series hub — `/dear-lottery-result-today`

- **Title:** `Dear Lottery Result Today – 1 PM, 6 PM & 8 PM | [D Month YYYY]`
- **Meta description:** `Dear Lottery result today, [D Month YYYY]: Dear Morning, Dear Evening and Dear Night winning numbers, first prize ₹1 Crore. Verified against official sources.`
- **H1:** `Dear Lottery Result Today`

### Archive hub — `/old-lottery-sambad-result`

- **Title:** `Lottery Sambad Old Result – Check Previous Days' Results`
- **Meta description:** `Check Lottery Sambad old results by date: previous 1 PM, 6 PM and 8 PM draws with verified winning numbers. Browse the archive by day or month.`
- **H1:** `Lottery Sambad Old Result`
- The archive hub is a date index, not a wall of numbers. It links to dated
  pages; it does not reproduce every past result table in full.

### Chart — `/lottery-sambad-chart`

- **Title:** `Lottery Sambad Chart – Monthly Results & Number History`
- **Meta description:** `Lottery Sambad chart: monthly 1 PM, 6 PM and 8 PM results and first-prize number history. Browse by month and open any day's verified result.`
- **H1:** `Lottery Sambad Chart`
- The chart page links to dated pages for every day it displays. See §4.

### Dated pages — `/lottery-sambad-result-DD-MM-YYYY`

- **Title:** `Lottery Sambad Result [D Month YYYY] – 1 PM, 6 PM & 8 PM`
  - Example: `Lottery Sambad Result 4 December 2026 – 1 PM, 6 PM & 8 PM`
- **Meta description:** `Lottery Sambad result [D Month YYYY]: Dear Morning 1 PM, Dear Evening 6 PM and Dear Night 8 PM winning numbers, first prize ₹1 Crore. Verified against official sources.`
  - If a draw is still unpublished at crawl time, the meta must **not** claim
    all three results are available. Use the fallback below until all three
    are published:
    `Lottery Sambad result [D Month YYYY]: 1 PM, 6 PM and 8 PM draws. Published results are verified against official sources; unpublished draws show Result Awaited.`
- **H1:** `Lottery Sambad Result – [D Month YYYY]`
- **Canonical:** the dated URL itself.
- One dated page per day. Never create a second URL for the same date
  (e.g. do not also publish `/result-2026-12-04` or `/04-december-2026`).

### Informational articles (blog / guides)

- **Title pattern:** `[Question or topic] – Lottery Sambad` — e.g.
  `How to Check Lottery Sambad Result Online – Lottery Sambad`
- **Meta description pattern:** a one-sentence answer to the question the
  article answers, ending with the site's verification note where relevant.
- Article titles must be honest: no "live" in the title unless the article
  is about a live draw, no prize claim the article does not support.

---

## 3. URL and date conventions

| Rule | Detail |
|------|--------|
| Slugs | Lowercase, hyphen-separated, no underscores, no stop-word stuffing. |
| Dated pages | `/lottery-sambad-result-DD-MM-YYYY` — two-digit day and month, four-digit year (e.g. `04-12-2026`). This matches how Indian users search for dates and keeps one predictable pattern. |
| No date in evergreen URLs | Draw hubs, state hubs, chart and archive URLs contain no date. The date lives in their title/meta and body, which update daily. |
| No query-string result pages | Results are never served at `?date=...` URLs. If a query-string URL is ever shared, it 301-redirects to the canonical dated URL. |
| Trailing slashes | One convention site-wide (no trailing slash). Redirect the other form. |
| Timezone | All dates and draw times are **IST (Asia/Kolkata)**. A draw dated "4 December 2026" means the draw held on that date in IST. Never use UTC dates in URLs, titles, or sitemaps. |
| Draw times | 1 PM = Nagaland Dear Morning; 6 PM = Sikkim Dear Evening; 8 PM = Nagaland Dear Night. State this mapping on every draw page; do not assume the reader knows it. |
| Sitemap dates | `<lastmod>` uses the IST date/time the page last changed, in ISO format with the `+05:30` offset. |
| Retired URLs | A URL that is removed gets a 301 redirect to the closest live equivalent, never a 404 and never a redirect to the homepage (soft-404 behaviour). Keep a redirect log in the repo. |

---

## 4. Internal linking plan

Internal links do two jobs here: they get new dated pages discovered and
indexed quickly, and they spread authority from the high-traffic homepage to
the archive. Every link below is a real, visible link in page content or
navigation — not a hidden footer dump.

### Site-wide navigation (every page)

- Header: Home (`/`) · Result Today (`/lottery-sambad-result-today`) ·
  1 PM · 6 PM · 8 PM (draw hubs) · Old Result · Chart.
- Footer: About, Contact, Privacy Policy, Terms, Disclaimer, plus links to
  the state hubs and the verification/corrections page (see §6).
- Breadcrumbs on every dated, draw, state, archive and chart page, e.g.
  `Home › Lottery Sambad Result › 4 December 2026`.

### Homepage (`/`) links out to

| Destination | Anchor text (use naturally; vary only where shown) | Placement |
|-------------|-----------------------------------------------------|-----------|
| `/lottery-sambad-result-today` | "Lottery Sambad result today" | Hero CTA + first paragraph |
| `/lottery-sambad-1-pm-result` | "Lottery Sambad 1 PM result" | 1 PM result card |
| `/lottery-sambad-6-pm-result` | "Lottery Sambad 6 PM result" | 6 PM result card |
| `/lottery-sambad-8-pm-result` | "Lottery Sambad 8 PM result" | 8 PM result card |
| Today's dated page | "Lottery Sambad result 4 December 2026" (current date) | "Full result for today" link under the summary |
| `/nagaland-state-lottery-results` | "Nagaland Lottery result" | State section |
| `/sikkim-state-lottery-results` | "Sikkim Lottery result" | State section |
| `/old-lottery-sambad-result` | "Lottery Sambad old result" | "Previous results" block |
| `/lottery-sambad-chart` | "Lottery Sambad chart" | "Monthly chart" block |
| Latest informational article | Article title as anchor | "Guides" block (rotate) |

### Dated page (`/lottery-sambad-result-DD-MM-YYYY`) links out to

- Previous day and next day (where the next day exists — never link to a
  future date) with anchor text "Lottery Sambad result [date]".
- The three draw hubs ("Lottery Sambad 1 PM result", etc.).
- The archive hub ("See all old Lottery Sambad results").
- The chart page ("See this month's Lottery Sambad chart").
- The verification/sources note (see §6).

### Draw hub links out to

- Today's dated page and the previous 7 dated pages for that draw, each
  with its date as anchor text (e.g. "4 December 2026").
- The state hub that operates that draw.
- The other two draw hubs ("Also check the 6 PM result" — one contextual
  sentence, not a link list).
- The chart page.

### State hub links out to

- Its draw hubs, today's dated page, the last 7 dated pages, the archive
  hub, and the other state hub (one contextual sentence).

### Archive hub and chart page link out to

- Every dated page they list (date as anchor text). This is the main
  discovery path for older dated pages: a dated page with no inbound links
  from the archive/chart is effectively orphaned — check for orphans
  monthly (see §7).

### Anchor-text guidance

- **Do:** use the target page's keyword naturally ("Lottery Sambad 1 PM
  result", "Nagaland Lottery result", "Lottery Sambad old result").
- **Do:** vary anchor text only when the meaning genuinely differs (date
  anchors, "full result for today").
- **Do not:** use generic anchors ("click here", "check here", "link") for
  result links.
- **Do not:** repeat the exact same keyword anchor to the same page many
  times on one page. One contextual link per target per page is enough; the
  nav and breadcrumbs do the rest.
- **Do not:** keyword-stuff — no paragraph that exists only to hold links,
  no footer block of dozens of keyword links, no links in hidden text.

### What not to link to

- No outbound links to ticket sellers, betting sites, "prediction" sites,
  or any site that sells lottery tickets or takes bets.
- Outbound links go only to official lottery sources (for verification),
  and to the site's own legal/information pages. Official-source links are
  `rel="nofollow"` only if they are user-submitted; editorial links to
  official results pages are normal links with clear labelling
  ("Official result — Nagaland State Lottery").

---

## 5. Structured data

Structured data is implemented with JSON-LD in the page `<head>` (or via
the Next.js metadata / JSON-LD component — one implementation, not both).
It must always match the visible page content. Structured data that
contradicts the page is worse than no structured data.

| Type | Used on | Notes |
|------|---------|-------|
| `Organization` | Every page (site-wide, once) | Name, URL, logo. No claims of government affiliation. `sameAs` only for profiles the site actually owns. |
| `WebSite` | Homepage | Name "Lottery Sambad", URL. Includes a `SearchAction` only if the site actually has a working on-site search; if there is no search box, omit `SearchAction` — do not invent one. |
| `BreadcrumbList` | Every dated, draw, state, archive, chart and article page | Must mirror the visible breadcrumb trail exactly. |
| `FAQPage` | Pages with a visible FAQ section (homepage, draw hubs, state hubs, Today hub) | Every `Question` in the JSON-LD must appear verbatim as a visible question + answer on the page. No FAQ markup for questions that are not on the page. |
| `Article` | Informational articles only | `headline`, `datePublished`, `dateModified`, `author` (a real person/byline — see `GROWTH.md` §6). `Article` is **not** used on result pages; result pages are data pages, not articles. |

### Rules

- **No fake ratings / review schema.** Never add `AggregateRating`,
  `Review`, or any star-rating markup. The site has no user reviews product
  to rate, and lottery results are not a reviewable product. Adding ratings
  would be misleading structured data and a policy risk.
- **No `Lottery` / gambling schema** that implies the site runs a lottery
  or sells entries. The site publishes results; it does not operate a draw.
- **No result numbers in structured data.** Winning numbers live in visible
  HTML tables only. Do not encode them in JSON-LD — there is no schema type
  for them, and inventing one invites misinterpretation.
- **"Result Awaited" must be visible, not structured.** An unpublished draw
  is shown as text on the page. Do not use structured data to imply a result
  exists before it is published.
- Validate every template with Google's Rich Results Test after any change
  to the JSON-LD, and re-validate after each new page type ships.

---

## 6. Content rules that affect SEO (E-E-A-T)

Search quality for a results site rests on trust. These are ranking-relevant,
not decoration:

- **Verification policy (published page).** A public page stating: results
  are checked against the official result before publishing; who checks
  them; what happens when an official source corrects a number; and how a
  reader can report an error. Link to it from every result page footer.
- **Sources.** Every dated page names its official source (e.g. the
  Nagaland / Sikkim state lottery result publication) and the time it was
  verified in IST. "Source: official result" with no named source is not
  enough.
- **Corrections.** If a published number is corrected, the dated page is
  updated in place, the correction is noted on the page with date/time, and
  the correction is logged on the corrections page. Never silently swap a
  number, and never delete the dated page.
- **Author bylines.** Informational articles carry a named author and a
  publication date. Result pages carry "Verified by [name/team], [time] IST"
  rather than a fake author persona.
- **No affiliation claims.** Every page that mentions the state lotteries
  carries the disclaimer that the site is independent and not affiliated
  with or endorsed by any state lottery or government body.
- **Thin content.** A dated page with all three draws unpublished is thin by
  nature — that is acceptable for a few hours, because the draws publish
  through the day. A dated page that stays thin (no results) past the 8 PM
  draw is a problem: investigate the source before the next day, and do not
  create extra pages to compensate.

---

## 7. Content calendar — first 90 days

Day 1 is the launch date. Dates below are relative; anchor them to the real
launch date when the calendar is put into operation.

### Daily (every day, 7 days a week)

| Time (IST) | Task |
|------------|------|
| ~1:00–1:15 PM | Publish + verify the 1 PM (Dear Morning) result. Update `/`, `/lottery-sambad-result-today`, `/lottery-sambad-1-pm-result`, and today's dated page. |
| ~6:00–6:15 PM | Publish + verify the 6 PM (Dear Evening) result. Update the same four pages. |
| ~8:00–8:15 PM | Publish + verify the 8 PM (Dear Night) result. Update the same four pages. Mark the day complete; confirm the dated page shows all three draws. |
| After 8 PM | Spot-check: homepage, Today hub, and dated page all agree; no "Result Awaited" left for a draw that has published; sitemap `<lastmod>` refreshed. |

Publishing means: numbers verified against the official source, entered in
Supabase, rendered by SSR, and visually checked on the live page. A result
that is in the database but not rendering is not published.

### Weekly (informational articles — 1 per week, 12 in 90 days)

Publish on the same weekday each week so readers and crawlers learn the
cadence. Suggested order (adjust to real search demand from Search Console
— see `GROWTH.md` §12):

1. How to Check Lottery Sambad Result Online (step-by-step, with screenshots of the site's own pages)
2. Lottery Sambad Result Timings Explained: 1 PM, 6 PM, 8 PM
3. Dear Lottery: Morning, Evening and Night Draws Explained
4. What Is the First Prize in Lottery Sambad? (₹1 Crore, and how prizes are structured)
5. How to Verify a Lottery Sambad Result (official sources, PNR/ticket checks)
6. How to Claim a Lottery Prize in India (general process, documents, deadlines — with a disclaimer to confirm with the official lottery office)
7. Nagaland State Lottery vs Sikkim State Lottery: What's the Difference?
8. Lottery Sambad Old Results: How to Find Any Past Date
9. Common Mistakes When Checking Lottery Results (wrong date, wrong draw, unofficial copies)
10. Lottery Sambad Chart: How to Read the Monthly Chart
11. Is Lottery Sambad Legal in India? (state lotteries, where they operate — factual, no legal advice)
12. What to Do If You Win a Lottery Prize (practical checklist, tax note to consult a professional, no financial advice)

Each article: 800–1,500 words, original writing, one clear question answered,
FAQ section where natural, internal links to the relevant draw/state/dated
pages, author byline + dates, no copied text from other results sites.

### Monthly

| Task | When |
|------|------|
| Chart update | 1st of the month: close the previous month's chart, open the new month, link every day of the previous month to its dated page. |
| Archive audit | 1st of the month: confirm every day of the previous month has a dated page, every dated page is in the sitemap, and none is orphaned (no inbound links). |
| Content review | Monthly: re-read the top 10 pages by Search Console clicks; fix stale dates, broken links, and outdated prize/timing claims. |
| Keyword review | Monthly: compare the keyword map (§1) against Search Console queries; add genuine new long-tail questions to FAQ/articles — do not create a new page for every query. |

### What the calendar deliberately excludes

- No "prediction", "lucky number", "guessing" or "today's winning number
  prediction" content. It is unverifiable, misleading, and a policy risk.
- No auto-generated article spun from a template with only the date changed.
- No regional-language pages until there is a real translation workflow
  (see `GROWTH.md` §10).

---

## 8. Common pitfalls

### Pitfall 1 — Thin date pages for unpublished results

**Problem:** A dated page created before its draws publish contains almost
no content, and if crawled in that state it looks like a thin/empty page.

**Mitigation:** The dated page is still legitimate — it is the day's
canonical page — but it must always carry real content even before results
arrive: the draw schedule, the prize note, the "Result Awaited" status with
the expected publication time, links to yesterday's result and the draw
hubs, and the FAQ. Never publish a dated page that is only a heading and
three "Awaited" lines. Never invent numbers to fill it. If a draw is
delayed, say so on the page ("The 1 PM result is delayed — the official
result has not been published yet") rather than leaving a bare "Awaited".

### Pitfall 2 — Duplicate titles across draw pages

**Problem:** The three draw hubs and the dated pages share most of their
words, so a template bug produces identical titles (e.g. all three draw
hubs titled "Lottery Sambad Result Today").

**Mitigation:** The title template always includes the distinguishing
element — draw time + draw name for hubs, full date for dated pages
(§2). Add a weekly automated check: list all indexed titles from the
sitemap and flag exact duplicates. Fix duplicates the same day; do not
wait for the monthly review.

### Pitfall 3 — Publishing unverified numbers

**Problem:** Numbers copied from a social-media post, a messaging forward,
or another results site turn out to be wrong, and the site republishes the
error as fact.

**Mitigation:** Two-source rule where possible (official result
publication + the state lottery's own channel). A single official source
is acceptable when it *is* the official publication. A non-official source
alone is never acceptable. If verification is impossible, the draw stays
"Result Awaited" and the page says why. Corrections follow §6.

### Pitfall 4 — Keyword cannibalisation

**Problem:** Two pages target the same keyword (e.g. a dated page and the
Today hub both optimised for "Lottery Sambad result today"), and neither
ranks well.

**Mitigation:** The keyword map (§1) assigns one primary keyword per page.
Before creating any new page, check the map. If the keyword is taken,
answer the query inside the existing page instead.

### Pitfall 5 — Date/timezone errors

**Problem:** A result is filed under the wrong date because the server or
the operator used UTC, or because the 8 PM draw was filed under the next
day.

**Mitigation:** All dates are IST (§3). The publishing checklist includes
a date check ("Is the IST date on the page today's date?"). The 8 PM draw
belongs to the same calendar date as the 1 PM and 6 PM draws that day.

### Pitfall 6 — Sitemap drift

**Problem:** New dated pages are published but the sitemap is stale, so
Google discovers them late or not at all.

**Mitigation:** The sitemap is generated from the same Supabase data as
the pages (dynamic sitemap), not hand-edited. Every new dated page appears
in the sitemap within minutes of publishing. Verify weekly in Search
Console (see §9).

### Pitfall 7 — Copying other results sites

**Problem:** Result tables, FAQ text, or articles lifted from competing
results sites create duplicate content and a credibility problem — and
copied numbers may be copied errors.

**Mitigation:** All explanatory copy is written originally for this site.
Result numbers come from official sources, not from other aggregators.
Quote official prize/timing facts in your own words.

---

## 9. Search Console checklist

Run through this checklist at launch, then weekly. Record the date each
item was last done.

### At launch

- [ ] Verify ownership of the production domain in Google Search Console
      (DNS or HTML-file method — use the production domain, not a preview URL).
- [ ] Submit the sitemap: `https://<domain>/sitemap.xml` (replace
      `<domain>` with the production domain). Confirm status "Success" and
      that the discovered-URL count looks right (not 0, not wildly above
      the real page count).
- [ ] Submit the image sitemap too, once result-sheet images exist
      (see `GROWTH.md` §8).
- [ ] Check "Pages" / coverage: confirm the homepage, Today hub, three
      draw hubs, two state hubs, archive hub, and chart are all indexed or
      at least "Discovered — currently not indexed" with a reason that is
      being worked through (not an error).
- [ ] Inspect the homepage URL ("URL Inspection" → "Request indexing")
      and the Today hub the same way.
- [ ] Set the preferred domain / canonical handling: confirm Google is
      using the production domain, not `www` vs apex duplicates and not a
      Cloudflare preview domain. Redirect preview domains to production.
- [ ] Confirm `robots.txt` allows crawling of all public result pages and
      does not accidentally block `/lottery-sambad-result-*` or the sitemap.

### Weekly (same weekday)

- [ ] **New dated pages:** URL-inspect today's and yesterday's dated pages;
      request indexing if they are not indexed within 24 hours. Do not
      request indexing for future dates (they do not exist).
- [ ] **Coverage monitoring:** review "Pages" for new errors (5xx, redirect
      errors, "Crawled — currently not indexed" spikes). A dated page that
      stays unindexed for 3+ days needs investigation: is it in the sitemap,
      linked from the homepage/archive, returning 200, and rendering its
      content server-side?
- [ ] **Performance:** note clicks/impressions for the 11 mapped keywords
      (§1) and the top queries overall. A sudden drop on one draw hub
      usually means a title/meta or content regression on that page — check
      the deploy history first.
- [ ] **Duplicates:** check the "Duplicate" / HTML-improvements signals and
      the title list for duplicate titles (see §8, Pitfall 2).
- [ ] **Sitemap freshness:** confirm the sitemap's newest `<lastmod>` is
      today's date and that the URL count grew by ~1 per day (one dated page
      per day), not by dozens (a template bug) or zero (a generation failure).
- [ ] **Mobile usability / Core Web Vitals:** review any new mobile-usability
      errors; result tables must be readable on a phone without horizontal
      scrolling breaking the layout (see `GROWTH.md` §7).

### Monthly

- [ ] Review the full keyword map against real queries (see `GROWTH.md`
      §12): promote genuine new questions into FAQ/articles; retire or
      merge pages that get no impressions after 60 days.
- [ ] Check that no dated page is returning a soft 404 ("Result Awaited"
      forever on a past date means a missed publication, not a valid page —
      fix the data, do not delete the page).
- [ ] Re-validate structured data after any template change (§5).

### What Search Console cannot do

- It cannot verify that a result number is correct — that is the
  verification workflow (§6, §8 Pitfall 3).
- It cannot make Google index a page on demand. "Request indexing" is a
  request, not a guarantee; consistent internal linking and sitemap
  freshness are what actually get dated pages indexed (see `GROWTH.md` §12).
