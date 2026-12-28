import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/supabase/server";
import { sendEmailVerification } from "@/lib/email-verification";

/**
 * Send or resend the email confirmation link for the signed-in
 * reader. Called right after sign-up and from the dashboard note.
 * Only ever mails the signed-in account's own address, so there is
 * nothing to enumerate here.
 */
export async function POST() {
  const { user } = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const result = await sendEmailVerification(user);
  return NextResponse.json({ ok: result.status !== "unavailable", status: result.status });
}
