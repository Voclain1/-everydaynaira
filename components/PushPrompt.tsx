"use client";

import { PushToggle } from "@/components/PushToggle";

/**
 * Visible push subscribe prompt for guide pages.
 *
 * The push channel works but has zero subscribers: the subscribe control
 * previously lived only as a compact footer button and in dashboard
 * Preferences, nowhere near the content readers are actually reading.
 * This card puts the same full <PushToggle /> where readers are — at the
 * end of a guide and beside the newsletter signup in the sidebar.
 * Where push is unsupported, PushToggle renders its graceful fallback
 * message instead of a button, so this card never breaks the page.
 */
export function PushPrompt() {
  return (
    <div className="border border-line bg-card p-6">
      <p className="font-semibold">Get new guides as they publish</p>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
        Browser notifications when a new guide goes live — no email, turn off anytime.
      </p>
      <div className="mt-4">
        <PushToggle />
      </div>
    </div>
  );
}
