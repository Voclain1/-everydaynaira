import { NextResponse } from "next/server";

import { EMAIL_RE, subscribeNewsletter } from "@/lib/newsletter";

/**
 * Public newsletter signup.
 *
 * Before 24 Dec 2026 this posted straight to Brevo/webhook and kept no
 * record on the site. Now consent is recorded in the
 * newsletter_subscribers ledger first, synced to Brevo, and a welcome
 * email is sent once. If Brevo is down/unconfigured the signup is still
 * captured and the admin sync button can push it later — but we never
 * claim success when nothing was recorded anywhere.
 */
export async function POST(req: Request) {
  const { email, source } = await req.json().catch(() => ({}));

  if (typeof email !== "string" || !EMAIL_RE.test(email.trim()))
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });

  const cleanSource =
    typeof source === "string" && /^[a-z0-9:_-]{1,60}$/i.test(source) ? source : "site";

  const result = await subscribeNewsletter({ email, source: cleanSource });

  if (!result.ok) {
    console.error("Newsletter signup failed", result.error);
    return NextResponse.json(
      { error: "We couldn't add you to the list just now." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
