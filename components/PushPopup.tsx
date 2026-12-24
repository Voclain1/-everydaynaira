"use client";

import { useEffect, useRef, useState } from "react";
import { PushToggle } from "@/components/PushToggle";
import { CONSENT_EVENT, SETTINGS_EVENT } from "@/components/CookieConsent";

const DISMISSED_KEY = "everydaynaira-push-popup-dismissed";
const SUBSCRIBED_KEY = "everydaynaira-push-popup-subscribed";
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

/** Show after the reader has had time to actually read something. */
const SHOW_DELAY_MS = 45_000;
/** A dismissal buys a week of quiet, not a permanent ban. */
const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Height of the cookie banner if it is on screen, else 0. The popup sits
 * above it by this much so both stay fully usable — the banner's buttons
 * are never covered, and ignoring the banner no longer hides the popup.
 */
function cookieBannerHeight(): number {
  const banner = document.querySelector('[aria-label="Cookie consent"]');
  return banner ? banner.getBoundingClientRect().height : 0;
}

async function isEligible(): Promise<boolean> {
  if (window.localStorage.getItem(SUBSCRIBED_KEY)) return false;
  const dismissedAt = Number(window.localStorage.getItem(DISMISSED_KEY) ?? 0);
  if (dismissedAt && Date.now() - dismissedAt < COOLDOWN_MS) return false;
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window) ||
    !VAPID_PUBLIC_KEY
  ) {
    return false;
  }
  if (Notification.permission === "denied") return false;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = registration ? await registration.pushManager.getSubscription() : null;
  return !subscription;
}

/**
 * Timed push subscribe popup.
 *
 * The end-of-article prompt alone gathered zero subscribers in its first
 * two days: most organic readers never reach it. This card appears once
 * a reader has spent ~45 seconds on the site, then respects their answer
 * — dismissed means a 7-day cooldown, subscribed (or already subscribed,
 * or notifications denied) means it never shows again.
 *
 * It never covers the other fixed prompts: if the cookie banner is still
 * unsettled at 45s the popup shows above it (bottom offset by the
 * banner's height) instead of giving up — first-time readers who ignore
 * the banner are exactly who enforcement must reach, and the cookie
 * choice stays visible and clickable underneath. If the install prompt
 * is on screen it retries shortly after. Fixed positioning, so showing
 * or dismissing it shifts no content.
 */
export function PushPopup() {
  const [visible, setVisible] = useState(false);
  const [bannerOffset, setBannerOffset] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const startedAt = Date.now();

    const maybeShow = async () => {
      if (cancelled) return;
      // Don't stack on the install prompt or the Christmas card
      // popup; check again shortly.
      if (
        document.querySelector('[aria-label="Install EverydayNaira"]') ||
        document.querySelector('[aria-labelledby="christmas-popup-title"]')
      ) {
        timers.push(setTimeout(() => void maybeShow(), 15_000));
        return;
      }
      if ((await isEligible()) && !cancelled) {
        setBannerOffset(cookieBannerHeight());
        setVisible(true);
      }
    };

    timers.push(setTimeout(() => void maybeShow(), SHOW_DELAY_MS));
    // Settling the cookie banner removes it, so a visible popup drops
    // back to its normal spot. The 45s timer governs showing either
    // way, so the popup never arrives before ~45s on site; consent
    // after the mark needs no action because the popup is already up
    // (or already answered).
    const onConsent = () => {
      const remaining = SHOW_DELAY_MS - (Date.now() - startedAt);
      if (remaining > 0) return;
      timers.push(setTimeout(() => setBannerOffset(cookieBannerHeight()), 50));
    };
    // Re-opening cookie settings brings the banner back; lift a visible
    // popup above it again the same way.
    const onSettings = () => {
      timers.push(setTimeout(() => setBannerOffset(cookieBannerHeight()), 50));
    };
    window.addEventListener(CONSENT_EVENT, onConsent);
    window.addEventListener(SETTINGS_EVENT, onSettings);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      window.removeEventListener(CONSENT_EVENT, onConsent);
      window.removeEventListener(SETTINGS_EVENT, onSettings);
    };
  }, []);

  useEffect(() => {
    if (visible) dialogRef.current?.focus();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const onResize = () => setBannerOffset(cookieBannerHeight());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [visible]);

  const dismiss = () => {
    window.localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible]);

  const onSubscribed = () => {
    window.localStorage.setItem(SUBSCRIBED_KEY, "1");
    // Leave the confirmation readable for a moment, then get out of
    // the reader's way.
    setTimeout(() => setVisible(false), 2_500);
  };

  if (!visible) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="push-popup-title"
      tabIndex={-1}
      style={bannerOffset > 0 ? { bottom: bannerOffset + 12 } : undefined}
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-card p-6 outline-none sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[22rem] sm:border-2"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss notification prompt"
        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center text-ink-2 hover:text-ink"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
      </button>
      <p className="flex items-center gap-3 text-sm text-ink-2">
        <span className="marker" aria-hidden /> Free, no email needed
      </p>
      <p id="push-popup-title" className="mt-3 pr-8 text-lg font-bold leading-snug tracking-[-0.02em]">
        Get new guides as they publish
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
        One browser notification when a new guide goes live. No spam, turn off anytime.
      </p>
      <div className="mt-4">
        <PushToggle onSubscribed={onSubscribed} />
      </div>
    </div>
  );
}
