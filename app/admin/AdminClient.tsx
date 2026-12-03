"use client";

import * as React from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { DRAWS } from "@/lib/results";
import { todayIST } from "@/lib/dates";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TodayRow {
  date: string;
  results: { draw_slug: string; draw_name: string; first_prize: string | null; status: string }[];
}

interface PendingRow {
  id: string;
  draw_date: string;
  first_prize: string | null;
  status: string;
}

interface LogRow {
  id: string;
  created_at: string | null;
  draw_slug: string | null;
  status: string | null;
  message: string | null;
}

const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export default function AdminClient() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [userEmail, setUserEmail] = React.useState<string | null>(null);
  const [authError, setAuthError] = React.useState("");
  const [authBusy, setAuthBusy] = React.useState(false);

  const [today, setToday] = React.useState<TodayRow | null>(null);
  const [pending, setPending] = React.useState<PendingRow[]>([]);
  const [logs, setLogs] = React.useState<LogRow[]>([]);
  const [dashError, setDashError] = React.useState("");
  const [dashLoading, setDashLoading] = React.useState(false);

  const [formDraw, setFormDraw] = React.useState("1pm");
  const [formDate, setFormDate] = React.useState(todayIST());
  const [formFirstPrize, setFormFirstPrize] = React.useState("");
  const [formStatus, setFormStatus] = React.useState("pending_verification");
  const [formFeedback, setFormFeedback] = React.useState("");
  const [formBusy, setFormBusy] = React.useState(false);

  React.useEffect(() => {
    if (!supabaseConfigured) return;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email) setUserEmail(data.session.user.email);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const loadDashboard = React.useCallback(async () => {
    setDashLoading(true);
    setDashError("");
    try {
      const res = await fetch("/api/archive?days=1");
      const data = await res.json();
      setToday(data.days?.[0] ?? null);
    } catch {
      setDashError("Could not load today's status.");
    }
    if (supabaseConfigured) {
      try {
        const supabase = createClient();
        const { data: pend } = await supabase
          .from("results")
          .select("id, draw_date, first_prize, status")
          .eq("status", "pending_verification")
          .order("draw_date", { ascending: false })
          .limit(20);
        setPending((pend ?? []) as PendingRow[]);
        const { data: logRows } = await supabase
          .from("automation_logs")
          .select("id, created_at, draw_slug, status, message")
          .order("created_at", { ascending: false })
          .limit(20);
        setLogs((logRows ?? []) as LogRow[]);
      } catch {
        setDashError("Could not load pending results or automation logs from Supabase.");
      }
    }
    setDashLoading(false);
  }, []);

  React.useEffect(() => {
    if (userEmail) loadDashboard();
  }, [userEmail, loadDashboard]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError(error.message);
      else if (data.user?.email) setUserEmail(data.user.email);
    } catch {
      setAuthError("Sign-in failed. Please try again.");
    }
    setAuthBusy(false);
  }

  async function signOut() {
    await createClient().auth.signOut();
    setUserEmail(null);
  }

  async function saveResult(e: React.FormEvent) {
    e.preventDefault();
    setFormFeedback("");
    const draw = DRAWS.find((d) => d.slug === formDraw);
    if (!draw) return;
    if (formFirstPrize && !/^\d{5}$/.test(formFirstPrize.trim())) {
      setFormFeedback("First prize must be a 5-digit number, or left blank for an awaited result.");
      return;
    }
    setFormBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("results").upsert(
        {
          draw_id: draw.id,
          draw_date: formDate,
          first_prize: formFirstPrize.trim() || null,
          first_prize_amount: draw.first_prize_amount,
          status: formStatus,
        },
        { onConflict: "draw_id,draw_date" }
      );
      if (error) {
        setFormFeedback(
          `Could not save: ${error.message}. Publishing requires an admin account with the right Row Level Security policy in Supabase — see the note below.`
        );
      } else {
        setFormFeedback("Saved. If the status is “published” and the row passed RLS, it will appear on the public result pages.");
        setFormFirstPrize("");
        loadDashboard();
      }
    } catch {
      setFormFeedback("Could not save the result. Check that Supabase is configured and you are signed in as an admin.");
    }
    setFormBusy(false);
  }

  if (!supabaseConfigured) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        <strong>Supabase is not configured.</strong> Set NEXT_PUBLIC_SUPABASE_URL and
        NEXT_PUBLIC_SUPABASE_ANON_KEY in the environment to enable admin sign-in. The public result pages work
        without it and show “Result Awaited” until results are published.
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="max-w-md">
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          <strong>Admin access required.</strong> Sign in with an admin account created in Supabase Auth, with a
          matching row in the profiles table. Accounts are created in the Supabase dashboard — this page cannot
          create them.
        </div>
        <form onSubmit={signIn} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-sm font-semibold text-navy">Email</label>
            <Input id="admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1 block text-sm font-semibold text-navy">Password</label>
            <Input id="admin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          {authError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{authError}</p>}
          <Button type="submit" disabled={authBusy}>{authBusy ? "Signing in…" : "Sign in"}</Button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Signed in as <strong className="text-navy">{userEmail}</strong>
        </p>
        <Button variant="outline" onClick={signOut}>Sign out</Button>
      </div>
      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        <strong>Note:</strong> publishing a result requires an admin account with the matching Row Level Security
        policy on the results table in Supabase. Rows saved with status “pending_verification” are held for a
        second check and are not shown as published until verified.
      </div>

      {dashError && <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{dashError}</p>}

      <section aria-label="Today's status" className="mb-8">
        <h2 className="mb-3 text-xl font-bold text-navy">Today&apos;s Status</h2>
        {dashLoading && <p className="text-slate-500">Loading…</p>}
        {today && (
          <div className="grid gap-4 md:grid-cols-3">
            {today.results.map((r) => (
              <div key={r.draw_slug} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="font-bold text-navy">{r.draw_name}</p>
                <p className="mt-1">
                  <Badge variant={r.status === "published" ? "success" : r.status === "pending_verification" ? "info" : "warning"}>
                    {r.status}
                  </Badge>
                </p>
                <p className="mt-2 font-mono text-lg">{r.first_prize ?? "—"}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Results manager" className="mb-8">
        <h2 className="mb-3 text-xl font-bold text-navy">Results Manager</h2>
        <form onSubmit={saveResult} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-2">
          <div>
            <label htmlFor="rm-draw" className="mb-1 block text-sm font-semibold text-navy">Draw</label>
            <select id="rm-draw" value={formDraw} onChange={(e) => setFormDraw(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
              {DRAWS.map((d) => (
                <option key={d.slug} value={d.slug}>{d.name} — {d.draw_time_label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rm-date" className="mb-1 block text-sm font-semibold text-navy">Date</label>
            <Input id="rm-date" type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="rm-first" className="mb-1 block text-sm font-semibold text-navy">First prize number (5 digits, optional)</label>
            <Input id="rm-first" value={formFirstPrize} onChange={(e) => setFormFirstPrize(e.target.value)} placeholder="5-digit number" inputMode="numeric" maxLength={5} />
          </div>
          <div>
            <label htmlFor="rm-status" className="mb-1 block text-sm font-semibold text-navy">Status</label>
            <select id="rm-status" value={formStatus} onChange={(e) => setFormStatus(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="pending_verification">Pending verification</option>
              <option value="published">Published</option>
              <option value="awaited">Awaited</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={formBusy}>{formBusy ? "Saving…" : "Save result"}</Button>
            {formFeedback && <p role="status" className="mt-3 text-sm text-slate-700">{formFeedback}</p>}
            <p className="mt-2 text-xs text-slate-500">
              Only numbers copied from the official result sheet should be entered. Saving as “published”
              without verification is against the result verification policy.
            </p>
          </div>
        </form>
      </section>

      <section aria-label="Pending verification" className="mb-8">
        <h2 className="mb-3 text-xl font-bold text-navy">Pending Verification</h2>
        {pending.length === 0 ? (
          <p className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            No results are waiting for verification.
          </p>
        ) : (
          <ul className="space-y-2">
            {pending.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
                <span className="font-medium text-navy">{r.draw_date}</span>
                <span className="font-mono">{r.first_prize ?? "—"}</span>
                <Badge variant="info">{r.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Automation logs" className="mb-8">
        <h2 className="mb-3 text-xl font-bold text-navy">Automation Logs</h2>
        {logs.length === 0 ? (
          <p className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            No automation log entries yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-navy-50">
                <tr>
                  <th className="px-4 py-2 text-left text-navy">Time</th>
                  <th className="px-4 py-2 text-left text-navy">Draw</th>
                  <th className="px-4 py-2 text-left text-navy">Status</th>
                  <th className="px-4 py-2 text-left text-navy">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2">{l.created_at ? new Date(l.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "—"}</td>
                    <td className="px-4 py-2">{l.draw_slug ?? "—"}</td>
                    <td className="px-4 py-2">{l.status ?? "—"}</td>
                    <td className="px-4 py-2">{l.message ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-label="Articles and FAQs" className="mb-8">
        <h2 className="mb-3 text-xl font-bold text-navy">Articles &amp; FAQs</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Articles and FAQ content are managed in the Supabase dashboard (content tables) or, for the three
          launch guides, in the site code at <code>app/articles/[slug]/page.tsx</code>. To add or edit an
          article, update the content table in Supabase and redeploy, or edit the article file and redeploy.
        </p>
        <p className="mt-2 text-sm">
          <Link href="/" className="font-semibold text-navy no-underline hover:underline">View the live site →</Link>
        </p>
      </section>
    </div>
  );
}
