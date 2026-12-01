import { NextResponse } from "next/server";

import { site } from "@/content/site";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TO = process.env.CONTACT_TO_EMAIL || site.email;
const FROM = process.env.CONTACT_FROM_EMAIL || "Aydieo Animation <onboarding@resend.dev>";

type Payload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  company?: unknown;
};

const bad = (errors: Record<string, string>) =>
  NextResponse.json({ ok: false, error: "validation", errors }, { status: 422 });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
    }
  }

  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const company = typeof body.company === "string" ? body.company.trim() : "";

  // Honeypot: answer as if it worked, do not send.
  if (company) return NextResponse.json({ ok: true });

  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 120) errors.name = "This field is required.";
  if (!EMAIL.test(email) || email.length > 180) errors.email = "Enter a valid email address.";
  if (message.length < 10 || message.length > 4000) errors.message = "Tell us a little more.";
  if (Object.keys(errors).length) return bad(errors);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info("[contact] demo mode — message not sent", {
      to: TO,
      name,
      email,
      messageLength: message.length,
    });
    return NextResponse.json({ ok: true, demo: true }, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: `New enquiry — ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[contact] Resend rejected the message", response.status, detail.slice(0, 400));
      return NextResponse.json({ ok: false, error: "delivery" }, { status: 502 });
    }
  } catch (error) {
    console.error("[contact] Resend request failed", error);
    return NextResponse.json({ ok: false, error: "delivery" }, { status: 502 });
  }

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
