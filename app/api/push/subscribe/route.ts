import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/supabase/server";

/**
 * POST /api/push/subscribe/ — save a browser push subscription.
 * DELETE /api/push/subscribe/ — remove one by endpoint.
 *
 * Why server-side: the browser used to upsert straight into
 * push_subscriptions with the publishable key. An upsert is
 * INSERT ... ON CONFLICT DO UPDATE, and Postgres requires SELECT
 * privilege + a SELECT policy for that path — which this table
 * deliberately does not give anon/authenticated, because a public
 * SELECT policy would expose every anonymous endpoint and key.
 * Every subscribe therefore failed with 42501 permission denied and
 * the subscriber count stayed at zero. Writing here with the secret
 * key (SUPABASE_SECRET_KEY, server-only, same pattern as
 * app/api/push/notify) keeps the table unreadable from browsers
 * while making subscribe actually work.
 *
 * user_id comes from the verified session cookie, never from the
 * request body, so nobody can attach a subscription to someone else.
 * Anonymous subscriptions (user_id null) stay allowed: readers can
 * turn notifications on before signing in.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BASE64URL = /^[A-Za-z0-9_-]+={0,2}$/;

function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) return null;
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function validEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function validKey(value: unknown, min: number, max: number): value is string {
  return (
    typeof value === "string" &&
    value.length >= min &&
    value.length <= max &&
    BASE64URL.test(value)
  );
}

export async function POST(request: Request) {
  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Push subscriptions are not configured (Supabase secret key is not set)." },
      { status: 503 },
    );
  }

  let endpoint: unknown;
  let p256dh: unknown;
  let auth: unknown;
  try {
    const json = (await request.json()) as {
      endpoint?: unknown;
      keys?: { p256dh?: unknown; auth?: unknown };
    };
    endpoint = json.endpoint;
    p256dh = json.keys?.p256dh;
    auth = json.keys?.auth;
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  // p256dh is a 65-byte uncompressed P-256 point (87 base64url chars);
  // auth is a 16-byte secret (22 chars). Ranges leave room for padding.
  if (!validEndpoint(endpoint) || !validKey(p256dh, 80, 120) || !validKey(auth, 20, 32)) {
    return NextResponse.json({ error: "Invalid push subscription." }, { status: 400 });
  }

  const { user } = await getCurrentUser();
  // No upsert/onConflict: push_subscriptions has no unique constraint on
  // endpoint (verified live 25 Dec 2026: POST returned 500 "there is no
  // unique or exclusion constraint matching the ON CONFLICT
  // specification", so subscribers stayed at 0 even after PR #62).
  // Delete-then-insert with the secret key works with today's schema;
  // migration 20261225020000 adds the unique index for the future.
  const row = {
    user_id: user?.id ?? null,
    endpoint,
    p256dh,
    auth,
    user_agent: (request.headers.get("user-agent") ?? "").slice(0, 300) || null,
  };
  const { error: deleteError } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", endpoint);
  const { error } = deleteError
    ? { error: deleteError }
    : await supabase.from("push_subscriptions").insert(row);
  if (error) {
    console.error("push subscribe: could not save subscription", error);
    return NextResponse.json(
      { error: "Could not save subscription.", detail: error.message },
      { status: 500 },
    );
  }
  return NextResponse.json({ subscribed: true });
}

export async function DELETE(request: Request) {
  const supabase = serviceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Push subscriptions are not configured (Supabase secret key is not set)." },
      { status: 503 },
    );
  }

  let endpoint: unknown;
  try {
    const json = (await request.json()) as { endpoint?: unknown };
    endpoint = json.endpoint;
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  if (!validEndpoint(endpoint)) {
    return NextResponse.json({ error: "Invalid push subscription." }, { status: 400 });
  }

  // Knowing the endpoint is the capability here, same as the old
  // anon delete policy: endpoints are unguessable push-service URLs
  // that only the subscribing browser is given.
  const { error } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", endpoint);
  if (error) {
    console.error("push subscribe: could not delete subscription", error);
    return NextResponse.json(
      { error: "Could not remove subscription.", detail: error.message },
      { status: 500 },
    );
  }
  return NextResponse.json({ subscribed: false });
}
