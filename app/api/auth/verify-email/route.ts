import { NextResponse } from "next/server";
import { redeemEmailVerification } from "@/lib/email-verification";

/**
 * Redeem a confirmation link. The /verify-email/ page posts the
 * token here (a POST, so mail-scanner link previews that only fetch
 * the page cannot use the link up). Answers are generic on purpose.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const token = typeof body?.token === "string" ? body.token : "";
  const { ok } = await redeemEmailVerification(token);
  return NextResponse.json({ ok });
}
