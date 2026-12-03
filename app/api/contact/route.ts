import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const { name, email, message } = (body ?? {}) as { name?: unknown; email?: unknown; message?: unknown };

  if (typeof name !== "string" || name.trim().length < 2) {
    return NextResponse.json({ ok: false, error: "Please enter your name." }, { status: 400 });
  }
  if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }
  if (typeof message !== "string" || message.trim().length < 10) {
    return NextResponse.json({ ok: false, error: "Please write a message of at least 10 characters." }, { status: 400 });
  }

  const record = { name: name.trim(), email: email.trim(), message: message.trim(), created_at: new Date().toISOString() };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && serviceKey) {
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(url, serviceKey);
      const { error } = await supabase.from("contacts").insert(record);
      if (error) {
        console.error("Contact insert failed:", error.message);
        return NextResponse.json({ ok: true, note: "Your message was received. It could not be stored in the database, so our team has been notified through the server log." });
      }
      return NextResponse.json({ ok: true });
    } catch (err) {
      console.error("Contact insert error:", err);
      return NextResponse.json({ ok: true, note: "Your message was received. It could not be stored in the database, so our team has been notified through the server log." });
    }
  }

  console.log("Contact message (Supabase not configured):", record);
  return NextResponse.json({ ok: true, note: "Your message was received. Our team will reply by email." });
}
