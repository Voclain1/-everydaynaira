import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Next.js 16 calls this `proxy` (formerly middleware). It refreshes the
 * Supabase session cookie so signed-in readers stay signed in.
 *
 * Scoped to the only routes whose server rendering reads the session
 * (dashboard, admin + auth callback). Public guides are static and auth UI is
 * client-side (browser client refreshes its own token), so running this
 * on every page/prefetch only burned Vercel Fluid CPU (94% of Hobby
 * allowance, Dec 2026) without changing what readers see.
 */
export default async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/auth/:path*"],
};
