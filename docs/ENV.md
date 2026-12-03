# Environment Variables

Every variable the Lottery Sambad project uses, where to get it, and
whether it is required. The template lives in `.env.example` — copy it
to `.env.local` for local development. **Never commit `.env.local`
or any real secret.**

## Required — application

| Variable | Where to get it | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Project Settings → API → Project URL | Public; safe to expose in the browser. Format: `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase dashboard → Project Settings → API → anon / public key | Public; safe to expose. Subject to RLS — it can only read published rows. |
| `NEXT_PUBLIC_SITE_URL` | Your deployed domain | Canonical site URL, no trailing slash. Default: `https://lotterysambad24.pages.dev` (free Cloudflare Pages subdomain, project "lotterysambad24"). Used for canonical URLs, sitemap and OG URLs — it is the single source of truth for the site URL. To move to a custom domain later, change ONLY this value and add the domain in Cloudflare Pages > Custom domains. |

## Required — server / automation (never in the browser)

| Variable | Where to get it | Notes |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase dashboard → Project Settings → API → service_role key | **Secret.** Bypasses RLS by design. Used only by the `fetch-results` Edge Function (as a function secret) and any admin scripts. Never put it in `NEXT_PUBLIC_*` vars, client code, or git. Rotate immediately if ever exposed. |
| `CRON_SECRET` | Generate it yourself: `openssl rand -hex 32` | **Secret.** Shared secret protecting `/api/cron/fetch-results` and the `fetch-results` Edge Function. Set the **same value** in three places: Cloudflare Worker vars (for `/api/cron/fetch-results`), Supabase Edge Function secrets, and (if used) the pg_cron job headers / Cloudflare Workers Cron Trigger secrets. The `/api/cron/fetch-results` route accepts `Authorization: Bearer <CRON_SECRET>`. |
| `SUPABASE_EDGE_FUNCTION_URL` | Supabase dashboard → Edge Functions → fetch-results, or build it: `<NEXT_PUBLIC_SUPABASE_URL>/functions/v1/fetch-results` | Optional. If unset, the API route constructs it from `NEXT_PUBLIC_SUPABASE_URL`. Set it explicitly only if the function lives at a custom URL. |

## Optional

| Variable | Where to get it | Notes |
|---|---|---|
| `PDF_PARSER_URL` | Your own parser service (see `docs/AUTOMATION.md`) | Edge Function secret only. URL of a service that accepts a PDF POST and returns `{ "text": "..." }`. Leave unset until such a service exists; the built-in naive extractor is used meanwhile. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console → Settings → Ownership verification → HTML tag (the `content` value) | Leave empty until the site is verified in Search Console. Used for the `google-site-verification` meta tag. |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | Google AdSense account → AdSense code (publisher ID, `ca-pub-…`) | **Leave empty until AdSense approves the site.** Ad slots are disabled while this is blank. Filling it in early does not speed up approval and risks showing blank/broken ad units. |

## Where each variable must be set

| Place | Variables |
|---|---|
| Local dev (`.env.local`, never committed) | All of the above you need locally; at minimum the three `NEXT_PUBLIC_*` values. |
| Cloudflare Worker (dashboard → Workers & Pages → lottery-sambad → Settings → Variables) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (only if a server component/route needs it — the cron route does not), `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET`, `SUPABASE_EDGE_FUNCTION_URL` (optional), `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_ADSENSE_CLIENT_ID`. |
| Supabase Edge Function secrets (`supabase secrets set …` or dashboard → Edge Functions → Secrets) | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `PDF_PARSER_URL` (optional). Note: `SUPABASE_URL` is auto-provided by Supabase to Edge Functions, but setting it explicitly is harmless. |

## Rotation

- **CRON_SECRET**: generate a new value, update Cloudflare Pages + Supabase function secrets + pg_cron (if used), redeploy the function. Cron runs during the swap will 401 and be retried at the next scheduled check — no data loss.
- **Service-role key**: rotate in Supabase dashboard → Project Settings → API, then update the Edge Function secret and redeploy. Treat any exposure as an incident: the key bypasses RLS.
- **Anon key**: safe to expose, but rotate it if it is ever abused (e.g. spam reads). The site keeps working after rotation once Cloudflare Worker vars are updated and redeployed.
