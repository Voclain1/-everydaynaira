import { NextResponse } from "next/server";

import { unsubscribeNewsletter, verifyUnsubscribe } from "@/lib/newsletter";

/**
 * One-click unsubscribe for transactional newsletter email (welcome).
 * Brevo campaigns carry Brevo's own per-recipient unsubscribe link; this
 * endpoint covers mail we send ourselves. Links are HMAC-signed per email,
 * so nobody can unsubscribe someone else. GET shows a confirmation page
 * result; POST supports RFC 8058 one-click from mail clients.
 */

function page(title: string, body: string, status = 200) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} — EverydayNaira</title></head>
<body style="margin:0;background:#f4f1e8;font-family:Georgia,serif;color:#1a2329">
<main style="max-width:560px;margin:12vh auto;padding:32px;background:#fffdf7;border:1px solid #ddd6c4">
<h1 style="margin:0 0 12px;font-size:28px">${title}</h1>
<p style="font-size:17px;line-height:1.55">${body}</p>
<p><a href="https://www.everydaynaira.com/" style="color:#123524;font-weight:bold">Back to EverydayNaira</a></p>
</main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

async function handle(req: Request) {
  const url = new URL(req.url);
  const email = url.searchParams.get("e") ?? "";
  const sig = url.searchParams.get("s") ?? "";
  if (!verifyUnsubscribe(email, sig)) {
    return page(
      "That link did not work",
      "The unsubscribe link is invalid or has expired. You can also turn off newsletter email in your account dashboard.",
      400,
    );
  }
  await unsubscribeNewsletter(email);
  return page(
    "You are unsubscribed",
    "No more newsletter emails from EverydayNaira. Account emails you asked for (like password resets) will still arrive. Changed your mind? Subscribe again anytime on the site.",
  );
}

export const GET = handle;
export const POST = handle;
