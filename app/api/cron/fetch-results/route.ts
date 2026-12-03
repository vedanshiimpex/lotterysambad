// Cron entrypoint: /api/cron/fetch-results?draw=1pm|6pm|8pm&date=YYYY-MM-DD
// Verifies the caller, then invokes the Supabase fetch-results Edge
// Function and returns its JSON verbatim. Called by pg_cron (primary) or a Cloudflare Workers Cron Trigger,
// or any scheduler that can send the CRON_SECRET bearer token — see docs/AUTOMATION.md.
//
// Auth: if CRON_SECRET is set, the request must carry
// `Authorization: Bearer <CRON_SECRET>`. If it is unset, requests are
// allowed ONLY in development; in production the route returns 401.
// (Cloudflare Workers Cron Triggers and pg_cron both send the secret
// explicitly; the Edge Function also checks CRON_SECRET
// check are the gates there — see docs/AUTOMATION.md for the trade-off
// and the recommended setup.)

export const dynamic = "force-dynamic";
// Runs on the Node.js runtime inside the Cloudflare Worker (nodejs_compat).
// OpenNext bundles it as a server function; no edge runtime export here.

function edgeFunctionUrl(): string | null {
  const explicit = process.env.SUPABASE_EDGE_FUNCTION_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/functions/v1/fetch-results`;
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET ?? "";

  if (cronSecret) {
    const auth = request.headers.get("authorization") ?? "";
    if (auth !== `Bearer ${cronSecret}`) {
      return Response.json({ ok: false, reason: "unauthorized" }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    // No secret configured in production: refuse rather than expose
    // an unauthenticated trigger that could hammer the official source.
    return Response.json(
      { ok: false, reason: "cron_secret_not_configured" },
      { status: 401 },
    );
  }

  const fnUrl = edgeFunctionUrl();
  if (!fnUrl) {
    return Response.json(
      { ok: false, reason: "supabase_not_configured" },
      { status: 500 },
    );
  }

  const { searchParams } = new URL(request.url);
  const draw = searchParams.get("draw") ?? "";
  const date = searchParams.get("date") ?? "";

  const target = new URL(fnUrl);
  if (draw) target.searchParams.set("draw", draw);
  if (date) target.searchParams.set("date", date);

  try {
    const res = await fetch(target.toString(), {
      method: "GET",
      headers: {
        // Forward the secret so the Edge Function can authenticate us.
        ...(cronSecret ? { "x-cron-secret": cronSecret } : {}),
        // Supabase Edge Functions also accept the anon key; include it
        // when available so Supabase's own JWT check passes.
        ...(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
          ? { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY }
          : {}),
      },
      // The Edge Function itself retries the official-source fetch.
      signal: AbortSignal.timeout(90_000),
    });

    const body = await res.json().catch(() => ({
      ok: false,
      reason: "invalid_edge_response",
    }));
    return Response.json(body, { status: res.status });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        reason: "edge_function_unreachable",
        message: err instanceof Error ? err.message : String(err),
      },
      { status: 502 },
    );
  }
}
