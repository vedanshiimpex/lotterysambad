# Deployment — Cloudflare Pages (free) + Supabase (free)

> **CLOUDFLARE ACCOUNT: mamaearth2026@gmail.com**
> This project uses the **mamaearth2026@gmail.com** Cloudflare account —
> NOT vedanshi.impex@gmail.com (dummyticket.shop). Every Cloudflare step
> below must be done while signed in to **mamaearth2026@gmail.com**.
>
> **Status 4 Dec 2026:** Muse's Cloudflare connection was reconnected
> to mamaearth2026@gmail.com, the account was listed (Pages 0, Zones 0,
> one old Worker `weathered-cell-2a66`), and that Worker was deleted
> with the user's confirmation — the account is now clean and deployment
> is unblocked.

Hosting is **Cloudflare Pages (free tier)** via the **OpenNext Cloudflare
adapter** (`@opennextjs/cloudflare`, package `opennextjs-cloudflare`),
deployed in Pages' `_worker.js` advanced mode (see
`scripts/pages-assemble.mjs`).
(Why OpenNext and not `@cloudflare/next-on-pages`: the Pages adapter is
deprecated and cannot bundle this Next.js 14.2 app; see the note in
`wrangler.toml`. The OpenNext output is assembled into a Pages bundle and
deployed with `wrangler pages deploy` — still $0, still Pages.)
Database, Auth, Storage and scheduled result fetching stay on **Supabase
(free tier)** — Supabase is the source of truth; nothing moves to D1/KV.
Together the two free tiers cost **$0**. The only possible cost is a domain
name, and only if you do not already own one — Cloudflare gives every Pages
project a free `<project-name>.pages.dev` subdomain, and a custom domain on
Cloudflare (hosting, DNS, SSL) is free.

> **Site name / URL — read this first.**
> The launch URL is **`https://lotterysambad24.pages.dev`** (Pages project
> name `lotterysambad24`). The user asked for
> `www.lotterysambad.pages.dev`, but **that is not possible**: Cloudflare
> only gives `<project-name>.pages.dev` as a free subdomain — there is no
> `www.` prefix on a `pages.dev` address. And the plain
> `lotterysambad.pages.dev` is already taken by another site
> (Sambadresult.com, verified live 4 Dec 2026), so
> the user chose project name `lotterysambad24`, giving the free launch URL
> `https://lotterysambad24.pages.dev`. (An earlier `lotterysambad` project,
> auto-suffixed by Cloudflare to `lotterysambad-9be.pages.dev`, was
> deleted, never deployed.)
> A `www.` address only becomes possible
> later with a **bought custom domain** (e.g. `www.lotterysambad.com`):
> buy the domain, add it in Pages → Custom domains, and it is just a DNS +
> custom-domain change — all URL paths stay identical, so nothing else
> changes. Do not claim `www.lotterysambad.pages.dev` works anywhere.

## Prerequisites

- A GitHub account and this repo pushed to GitHub.
- A Cloudflare account (free) — **mamaearth2026@gmail.com** for this project
  (see the box above). Do not use the dummyticket.shop account.
- A Supabase account (free) — create the project first, it is needed below.
- (Optional) A domain you own, if you want a custom domain instead of
  the free Pages subdomain (the free URL will be
  `https://lotterysambad24.pages.dev` under the new account).

## 1. Supabase project

1. Supabase dashboard → New project. Note the project URL and anon key
   (Settings → API). Pick the region closest to your audience
   (Mumbai / Singapore for India).
2. SQL Editor → run `supabase/schema.sql` (creates 11 tables, RLS, triggers).
3. SQL Editor → run `supabase/seed.sql` (3 draws, FAQs, articles, SEO pages).
   The `results` table stays **empty** on purpose — no fake numbers.
4. Auth → Users → add your admin user (email + password). Then in SQL Editor:
   `insert into profiles (id, email, role) values ('<auth-user-uuid>', '<email>', 'admin');`
   Only rows with `role = 'admin'` can write results (see RLS in `schema.sql`).
5. Storage → create buckets: `result-sheets` (public) and `automation-logs`
   (private). See `docs/AUTOMATION.md` for what goes in each.
6. Generate a secret: `openssl rand -hex 32` → this is `CRON_SECRET`.
   Keep the same value in Supabase Edge Function secrets, Cloudflare Pages
   env vars, and the pg_cron job (step 3).

## 2. Deploy the result-fetch Edge Function

```bash
npm i -g supabase
supabase login
supabase link --project-ref <your-project-ref>
supabase secrets set CRON_SECRET=<same-value-as-step-1.6> SUPABASE_URL=https://<project-ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
supabase functions deploy fetch-results
```

Verify: `curl` the function with the secret header — it should return
`{ ok: false, reason: "source_not_configured" }` until the official PDF URL
pattern is confirmed (see `docs/AUTOMATION.md` → "Enabling a source").

## 3. Schedule the checks (pick ONE primary)

### Option A — pg_cron inside Supabase (recommended, free)

Enable the `pg_cron` and `pg_net` extensions (Database → Extensions), then
run the nine `cron.schedule(...)` statements in `docs/AUTOMATION.md`
(07:50 / 08:15 / 08:45 UTC for 1 PM; 12:50 / 13:15 / 13:45 UTC for 6 PM;
14:50 / 15:15 / 15:45 UTC for 8 PM). Each calls the Edge Function directly.

### Option B — Cloudflare Workers Cron Trigger (alternative, free)

Workers free tier = 100,000 requests/day. Create a scheduled Worker whose
`scheduled()` handler calls the Edge Function with the `CRON_SECRET`
header (snippet in `docs/AUTOMATION.md`). Set `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `CRON_SECRET` as Worker secrets.

Do **not** run both A and B — duplicate fetches are idempotent but noisy.

## 4. Push to GitHub

```bash
git init && git add . && git commit -m "Lottery Sambad portal"
git remote add origin https://github.com/<you>/lottery-sambad.git
git push -u origin main
```

## 5. Deploy to Cloudflare Pages (free)

> Sign in to Cloudflare with **mamaearth2026@gmail.com** — not the
> dummyticket.shop account (vedanshi.impex@gmail.com). If the dashboard
> shows that old account, sign out and sign back in before creating
> anything.
>
> Deployment is unblocked — Muse is connected as mamaearth2026@gmail.com
> (reconnected 4 Dec 2026).

### Option A — from your laptop (recommended first deploy)

```bash
npm run pages:build      # next build + opennextjs-cloudflare build -> .open-next/
npm run pages:deploy     # assembles .pages/ (with _worker.js) + wrangler pages deploy
```

This creates (or updates) the Pages project **`lotterysambad24`**, whose free
URL is `https://lotterysambad24.pages.dev`. First deploy takes a few minutes.

### Option B — GitHub Actions (after the first manual deploy works)

Push to `main` and the optional `.github/workflows/cloudflare-pages.yml`
builds, assembles and deploys automatically (needs repo secrets
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, created while signed
in to mamaearth2026@gmail.com).

### 5c. Environment variables

Set these in the Pages project (dashboard → Workers & Pages →
lotterysambad24 → Settings → Environment Variables, Production + Preview):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` — `https://lotterysambad24.pages.dev`
  (or your custom domain later)
- `CRON_SECRET` (same value as step 1.6 — needed by
  `/api/cron/fetch-results`)
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (only after you verify in Search
  Console; leave empty until then)
- `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (leave **empty** until AdSense approves
  you; see `docs/ADSENSE.md`)
- Do **not** put `SUPABASE_SERVICE_ROLE_KEY` in Pages env vars — the
  browser bundle must never see it. It lives only in Supabase Edge
  Function secrets.

Node version: 20 (the adapter requires Node 18.17+; local dev uses Node 20+).

## 6. Custom domain (optional, still $0 hosting)

Pages project → Settings → Custom domains → Add a custom domain → enter your domain.
Cloudflare provides DNS + SSL free. If the domain's DNS is already on
Cloudflare, this is one click. Then update `NEXT_PUBLIC_SITE_URL` to the
custom domain and redeploy. Domain *registration/renewal* itself is the
only possible cost, paid to your registrar if you do not already own
the domain.

## 6a. Free domain now, custom domain later (the launch plan)

Launch on the free Cloudflare Pages subdomain — no domain purchase needed:

1. The Pages project name is `lotterysambad24`, so the launch URL is
   `https://lotterysambad24.pages.dev`. `NEXT_PUBLIC_SITE_URL` already
   defaults to exactly that value, and it is the single source for
   canonicals, sitemap, OG URLs and robots — nothing else hardcodes a
   domain.
2. Verify `lotterysambad24.pages.dev` in Google Search Console and submit
   its sitemap (`https://lotterysambad24.pages.dev/sitemap.xml`).
3. Grow traffic on the free subdomain. When real organic traffic arrives
   and a custom domain is worth it:
   - Buy the domain (Cloudflare Registrar or any registrar).
   - Pages project → Custom domains → add it and set it as primary.
     Cloudflare auto-issues SSL and serves the site on the new domain;
     the `pages.dev` address keeps working and Cloudflare redirects it
     to the custom domain.
   - Change **one** value: `NEXT_PUBLIC_SITE_URL` in Pages env vars to
     the custom domain, then redeploy.
   - Resubmit the sitemap in Search Console from the new domain.
   - **www.:** this is also when `www.` becomes possible — e.g.
     `www.lotterysambad.com` as the custom domain. It is the same
     DNS + custom-domain change; paths stay identical.

**SEO caution, stated honestly:** a domain move is a real migration —
in Search Console, do the change-of-address check and monitor coverage
for a few weeks after the switch. The move is painless here *because*
URL paths never change: every page keeps its clean slug
(`/lottery-sambad-result-today`, `/lottery-sambad-result-04-12-2026`,
…), so only the host changes and redirects are one-to-one. Never change
paths at the same time as the domain.

## 7. Search Console + sitemap

1. Google Search Console → add the production property → verify with the
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` value (set it in Pages env vars
   and redeploy).
2. Submit sitemap: `<production-url>/sitemap.xml`.
3. Request indexing for `/`, `/lottery-sambad-result-today` and the three
   draw pages. Date pages enter the sitemap only once a verified result
   is published for that date.

## 8. Post-deploy checklist

- [ ] Homepage loads, IST clock ticks, all three draw cards show
      "Result Awaited" (correct — no results published yet).
- [ ] `/sitemap.xml` and `/robots.txt` return 200.
- [ ] No page links to a 404 (nav + footer spot-check).
- [ ] `CRON_SECRET` matches in Supabase secrets and Pages env vars.
- [ ] pg_cron jobs (or Workers trigger) exist and the first run appears in
      `automation_logs` in Supabase.
- [ ] Admin login works at `/admin` with the admin user from step 1.4.
- [ ] Contact form at `/contact` submits and (once Supabase is configured)
      writes to the `contacts` table.

## Free-tier limits to know

| Service | Free tier | Limit that matters |
|---|---|---|
| Cloudflare Pages | $0 | 500 builds/month; unlimited bandwidth/requests for static assets |
| Cloudflare Workers (cron alternative) | $0 | 100,000 requests/day |
| Supabase | $0 | 500 MB database, 1 GB file storage, 50,000 monthly active users — ample for this site's launch phase |
| GitHub Actions (optional deploy workflow) | $0 | 2,000 minutes/month |

## Rollback

- **Bad Pages deploy:** Pages project → Deployments → previous deployment
  → Retry deployment (or roll back via the dashboard).
- **Bad data:** results are never overwritten by the fetcher on conflict —
  a conflicting row goes to `pending_verification`; fix it in `/admin`
  and check `audit_logs`.
- **Bad schema change:** restore from a Supabase database backup
  (dashboard → Database → Backups; free tier keeps 7 days).
