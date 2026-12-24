"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const DISMISSED_KEY = "everydaynaira-christmas-2026-dismissed";

/**
 * Christmas card popup window: 25-26 December 2026, Africa/Lagos.
 * Lagos is UTC+1 year-round (no daylight saving), so the window is
 * 2026-12-24T23:00:00Z to 2026-12-26T23:00:00Z. The Lagos calendar
 * date is double-checked with Intl before showing, so a reader in
 * another timezone still sees it on Lagos Christmas/Boxing Day only.
 */
const WINDOW_START_MS = Date.UTC(2026, 11, 24, 23, 0, 0);
const WINDOW_END_MS = Date.UTC(2026, 11, 26, 23, 0, 0);
const SHOW_DELAY_MS = 1_200;

/** Pages where a greeting must never interrupt the task. */
const SUPPRESSED_PREFIXES = ["/admin", "/sign-in", "/sign-up", "/auth"];

function lagosDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function inWindow(now: Date): boolean {
  const t = now.getTime();
  if (t < WINDOW_START_MS || t >= WINDOW_END_MS) return false;
  const date = lagosDate(now);
  return date === "2026-12-25" || date === "2026-12-26";
}

/**
 * Merry Christmas card popup, 25-26 Dec 2026 (Lagos) only.
 *
 * Shows once per device: dismissing (close button, Escape, or tapping
 * the backdrop) is remembered in localStorage, so it never reappears
 * on Boxing Day or on later visits. It auto-closes at Lagos midnight
 * ending 26 Dec if left open. Accessible modal: labelled dialog,
 * focus moves in on open and returns on close, Tab is trapped,
 * Escape closes, body scroll is locked while open. Fixed overlay, so
 * showing or dismissing shifts no page content.
 */
export function ChristmasPopup() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Storage unavailable (private mode): still close for this visit.
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    if (SUPPRESSED_PREFIXES.some((p) => pathname?.startsWith(p))) return;
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(DISMISSED_KEY) === "1";
    } catch {
      dismissed = false;
    }
    if (dismissed) return;

    const now = Date.now();
    if (now >= WINDOW_END_MS) return;
    const showIn = Math.max(SHOW_DELAY_MS, WINDOW_START_MS - now + SHOW_DELAY_MS);
    const showTimer = setTimeout(() => {
      if (inWindow(new Date())) setVisible(true);
    }, showIn);
    return () => clearTimeout(showTimer);
  }, [pathname]);

  // Auto-close when the Lagos window ends, without marking dismissed
  // (the window check alone keeps it gone afterwards).
  useEffect(() => {
    if (!visible) return;
    const remaining = WINDOW_END_MS - Date.now();
    if (remaining <= 0) {
      const t = setTimeout(() => setVisible(false), 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setVisible(false), remaining);
    return () => clearTimeout(t);
  }, [visible]);

  // Focus management, scroll lock, Escape and Tab trap.
  useEffect(() => {
    if (!visible) return;
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      returnFocusRef.current?.focus();
    };
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
      onClick={dismiss}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="christmas-popup-title"
        aria-describedby="christmas-popup-description"
        className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-[#0c2420] shadow-2xl outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="christmas-popup-title" className="sr-only">
          Merry Christmas from EverydayNaira
        </h2>
        <p id="christmas-popup-description" className="sr-only">
          Wishing you a season of peace, joy and plenty, and a new year full
          of smart money moves.
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          aria-label="Close Christmas greeting"
          className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white outline-none transition hover:bg-black/65 focus-visible:ring-2 focus-visible:ring-lime"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 16 16"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
        <Image
          src="/images/christmas-card-2026.jpg"
          alt="EverydayNaira Merry Christmas card: wishing you a season of peace, joy and plenty, and a new year full of smart money moves."
          width={1080}
          height={1350}
          priority
          sizes="(max-width: 640px) 92vw, 384px"
          className="max-h-[76dvh] w-full object-contain"
        />
        <button
          type="button"
          onClick={dismiss}
          className="block w-full bg-lime px-4 py-3.5 text-base font-bold text-on-lime outline-none transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink"
        >
          Merry Christmas — close
        </button>
      </div>
    </div>
  );
}
