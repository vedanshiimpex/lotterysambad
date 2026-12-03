# Lottery Sambad — Daily Lottery Results Portal

Independent information portal for **Lottery Sambad** (Nagaland Dear Morning
1 PM, Sikkim Dear Evening 6 PM, Nagaland Dear Night 8 PM) results, built for
organic search in India. It publishes only verified results from official
state lottery publications — unpublished draws honestly show
**"Result Awaited"**. It never sells tickets, never takes bets, and is not
affiliated with any government lottery department.

> **Hosting:** Cloudflare Pages free tier (OpenNext adapter, `_worker.js` mode) · **Data/Auth:**
> Supabase free tier · **Cost: $0** (a custom domain later is the only
> possible cost) · **Cloudflare account: mamaearth2026@gmail.com** (account id
> `82446bce6634f581f9f1866de0717caa`) · **Pages project: `lotterysambad24`** ·
> **Live URL: https://lotterysambad24.pages.dev** (Pages project
> `lotterysambad24`, created 4 Dec 2026, project id
> `d607d397-2965-44b8-a342-5111ae31d46d`) — do not deploy under any
> other account. Why not plain `lotterysambad.pages.dev`? That
> subdomain is already taken by another site (Sambadresult.com, a
> different lottery-results site — verified live 4 Dec 2026), so
> the user chose project name `lotterysambad24`, giving
> `https://lotterysambad24.pages.dev`. An earlier `lotterysambad`
> project (Cloudflare auto-suffixed it to
> `lotterysambad-9be.pages.dev`) was deleted, never deployed.
> A bought custom domain later can replace it. Muse's Cloudflare
> connection was reconnected to mamaearth2026@gmail.com on 4 Dec 2026
> and the old Worker was deleted, so deployment is now unblocked.
> Deploy via `npm run pages:deploy` (needs a Cloudflare API token)
> or GitHub-connected Pages.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in Supabase values (see docs/ENV.md)
npm run dev                  # http://localhost:3000
npm run build                # plain Next.js production build (must pass)
npm run pages:build          # Cloudflare build: next build + OpenNext adapter
npm run pages:deploy         # assemble .pages/ + deploy to Cloudflare Pages (account mamaearth2026@gmail.com — deploy is unblocked)
```

## Architecture

```
User / Googlebot
  └─ Cloudflare (free) — serves static pages from the CDN, dynamic routes
     from a Worker built by the OpenNext Cloudflare adapter
       ├─ Next.js 14 App Router (SSR + static prerendering, ISR-ready)
       │   ├─ app/            36 routes: home, 3 draw pages, date pages,
       │   │                   archive, chart, info/policy pages, articles, /admin
       │   ├─ components/     ResultCard, PrizeTable, ISTClock, AdSlot, ...
       │   └─ lib/            results.ts (data layer), dates.ts (IST),
       │                       seo.ts (metadata + JSON-LD), supabase.ts
       └─ Supabase (free) — Postgres + Auth + Storage + Edge Functions
           ├─ results table (UNIQUE(draw_id, draw_date) — no duplicates)
           ├─ fetch-results Edge Function (Deno): fetch official PDF →
           │  validate → publish, or hold as pending_verification
           ├─ pg_cron (primary scheduler) or Cloudflare Workers Cron
           │  Trigger (alternative) — 3 checks per draw, IST times in
           │  docs/AUTOMATION.md
           └─ /admin dashboard (Supabase Auth + RLS admin role)
```

### Why OpenNext, not @cloudflare/next-on-pages

`@cloudflare/next-on-pages` was tried first (it was the original plan) and
is **deprecated** — its own install notice directs users to the OpenNext
adapter. It cannot build this Next.js 14.2 app: its esbuild step fails on
the bare `async_hooks` require in Next 14.2's edge runtime, and its latest
release drops Next 14.2 support entirely (peer `>=14.3.0`). The OpenNext
Cloudflare adapter (`@opennextjs/cloudflare` 1.2.0) builds and serves the
site correctly; both builds are verified below. One consequence, undone
from the next-on-pages plan: dynamic routes use the **Node.js runtime**
inside the Worker (`nodejs_compat`) instead of `runtime = 'edge'` — OpenNext
requires edge functions to be separate, and the Node server bundle is its
supported path.

## Routes (36)

| Route | Purpose |
|---|---|
| `/` | Home — exact SEO title "Lottery Sambad Result Today – 1 PM, 6 PM & 8 PM Results" |
| `/lottery-sambad-result-today` | Today's all-draws page |
| `/lottery-sambad-1-pm-result`, `/lottery-sambad-6-pm-result`, `/lottery-sambad-8-pm-result` | Per-draw pages |
| `/lottery-sambad-result-DD-MM-YYYY` | Date page (rewrite → `/lottery-sambad-result/[date]`; partial-segment folders don't match in Next 14 App Router) |
| `/old-lottery-sambad-result`, `/lottery-sambad-results/[year]`, `/lottery-sambad-results/[year]/[month]` | Archive with date/draw/month filters |
| `/lottery-sambad-chart` | Monthly chart, printable/exportable |
| `/dear-lottery-result-today`, `/nagaland-state-lottery-results`, `/sikkim-state-lottery-results`, `/previous-lottery-sambad-results`, `/lottery-information`, `/how-to-check-lottery-sambad-results`, `/how-lottery-prize-claims-work`, `/lottery-sambad-result-pdf` | SEO info pages, each unique |
| `/articles/[slug]` | CMS articles (3 seeded) |
| `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/editorial-policy`, `/result-verification-policy`, `/sources-and-corrections`, `/responsible-lottery-information` | Trust/policy pages |
| `/admin` | Admin dashboard (Supabase Auth login, results CRUD, pending verification, automation logs) |
| `/sitemap.xml`, `/robots.txt` | Dynamic sitemap (published dates only) |

## Environment variables

See `.env.example` and `docs/ENV.md`. The site URL is fully env-driven:
`NEXT_PUBLIC_SITE_URL` (default `https://lotterysambad24.pages.dev`, the free
Cloudflare Pages subdomain for project `lotterysambad24` under the
mamaearth2026@gmail.com account) is the single source for canonicals,
sitemap, OG URLs and robots. Switching to a custom domain later = change
that one variable + add the domain in Cloudflare. Note:
`www.lotterysambad.pages.dev` is not possible — Cloudflare only gives
`<project-name>.pages.dev` for free; `www.` needs a bought custom domain.

## Docs

- `docs/DEPLOYMENT.md` — Cloudflare-first deploy, step by step (free)
- `docs/AUTOMATION.md` — fetch/validate/publish pipeline, schedules, pg_cron SQL, Workers Cron alternative
- `docs/ENV.md` — every env var
- `docs/SEO.md` — keyword map, internal linking, 90-day content calendar
- `docs/ADSENSE.md` — AdSense readiness (slots render nothing until a real publisher ID is set; approval not guaranteed)
- `docs/GROWTH.md` — traffic playbook (top 7 in the final report)

## Automation status (honest)

The fetcher is built and wired, but the official daily PDF URL pattern is
**not yet confirmed** — `supabase/config/sources.json` has no `urlTemplate`
for Nagaland, and the Sikkim source is marked TO VERIFY and disabled. Until
those are confirmed from the live official sites and added, the Edge
Function returns `source_not_configured` and every draw shows
"Result Awaited". That is correct behaviour, not a bug. See
`docs/AUTOMATION.md` → "Enabling a source".

## Verification (4 Dec 2026, local)

- `npm run build` — **pass**, 36 routes.
- `npm run pages:build` (`opennextjs-cloudflare build`) — **pass**,
  worker saved in `.open-next/worker.js`.
- Local preview smoke test (`opennextjs-cloudflare preview`): `/` 200 with
  exact homepage title, `/lottery-sambad-result-04-12-2026` 200,
  `/sitemap.xml`, `/robots.txt`, `/lottery-sambad-chart`,
  `/old-lottery-sambad-result`, `/admin`, `/contact` all 200; future date
  and unknown page correctly 404.
- Content audit: no lorem ipsum, no invented 5-digit prize numbers, no
  hardcoded domains, no fake AdSense ID.

## What the user must supply (4 things)

1. **Supabase project (free)** — URL, anon key, service-role key.
2. **Cloudflare account access** — done: Muse is connected as
   mamaearth2026@gmail.com (reconnected 4 Dec 2026, old Worker deleted,
   account clean). No further Cloudflare account step is needed.
3. **GitHub repo** — push this folder so Cloudflare can connect to it
   (or deploy from CLI).
4. **Google Search Console verification value** — after the site is live
   (set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`); AdSense publisher ID only
   after AdSense approval.
