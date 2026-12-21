"use client";

import Link from "next/link";
import { useAuth } from "@/lib/supabase/use-auth";
import { IconDashboard, IconUser } from "./Icons";

/**
 * Header auth slot — always visible at every width, labels included:
 * "Dashboard" (primary, with a grid icon) when logged in,
 * "Sign in" (ghost, with a user icon) + "Sign up" (primary) when logged out.
 * Buttons stay compact below sm (tighter padding, smaller text) so the
 * whole mobile header — logo mark, search, auth, hamburger — fits a
 * 360px-wide phone without wrapping or overflowing.
 * It always renders — when Supabase is not configured yet there is no
 * session, so it shows the logged-out pair, which leads to pages that
 * explain accounts are not set up yet. While the session is still being
 * checked it renders a same-size placeholder button, not null, so the
 * header does not jump when the session resolves.
 */
export function AuthNav() {
  const { loading, user } = useAuth();
  if (loading) {
    return (
      <span aria-hidden className="btn btn-primary pointer-events-none !px-2.5 !py-2.5 text-sm sm:!px-4 sm:text-[0.975rem]">
        <IconDashboard size={17} />
        <span className="invisible">Dashboard</span>
      </span>
    );
  }
  if (user) {
    return (
      <Link prefetch={false} href="/dashboard/" className="btn btn-primary !px-2.5 !py-2.5 text-sm sm:!px-4 sm:text-[0.975rem]">
        <IconDashboard size={17} />
        Dashboard
      </Link>
    );
  }
  return (
    <span className="flex items-center gap-1.5 sm:gap-2">
      <Link prefetch={false} href="/sign-in/" className="btn btn-ghost !px-2.5 !py-2.5 text-sm sm:!px-4 sm:text-[0.975rem]">
        <IconUser size={17} />
        Sign in
      </Link>
      <Link prefetch={false} href="/sign-up/" className="btn btn-primary !px-2.5 !py-2.5 text-sm sm:!px-4 sm:text-[0.975rem]">
        Sign up
      </Link>
    </span>
  );
}

/** Same links for the mobile menu, where the desktop slot sits beside the hamburger. */
export function AuthNavMobile() {
  const { loading, user } = useAuth();
  if (loading) {
    return (
      <li aria-hidden>
        <span className="btn btn-primary pointer-events-none mt-4 w-full justify-center">Dashboard</span>
      </li>
    );
  }
  if (user) {
    return (
      <li>
        <Link prefetch={false} href="/dashboard/" className="btn btn-primary mt-4 w-full justify-center">
          <IconDashboard size={17} />
          Dashboard
        </Link>
      </li>
    );
  }
  return (
    <>
      <li>
        <Link prefetch={false} href="/sign-in/" className="btn btn-ghost mt-4 w-full justify-center">
          <IconUser size={17} />
          Sign in
        </Link>
      </li>
      <li>
        <Link prefetch={false} href="/sign-up/" className="btn btn-primary mt-3 w-full justify-center">
          Sign up
        </Link>
      </li>
    </>
  );
}
