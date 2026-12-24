"use client";

import { useEffect, useState } from "react";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const normalized = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(normalized);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

type PushState = "checking" | "unsupported" | "unconfigured" | "off" | "on" | "denied";

/**
 * "Get notified about new guides" switch. The browser subscription is
 * saved by POST /api/push/subscribe/ (server-side, secret key) and
 * sending happens in app/api/push/notify. Saving straight from the
 * browser with an upsert cannot work: ON CONFLICT DO UPDATE needs
 * SELECT privilege + policy, which push_subscriptions deliberately
 * withholds from anon/authenticated so endpoints stay private. That
 * mismatch silently kept subscribers at zero until Dec 2026.
 * Renders nothing useful — and says so — when the browser has no push
 * support or the VAPID key is not set yet.
 */

async function saveSubscription(method: "POST" | "DELETE", body: unknown) {
  const response = await fetch("/api/push/subscribe/", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as {
      error?: string;
      detail?: string;
    } | null;
    throw new Error(data?.detail || data?.error || `HTTP ${response.status}`);
  }
}

function errorDetail(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "unknown error";
}
export function PushToggle({ compact = false, onSubscribed }: { compact?: boolean; onSubscribed?: () => void }) {
  const [state, setState] = useState<PushState>("checking");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      if (
        typeof window === "undefined" ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        if (mounted) setState("unsupported");
        return;
      }
      if (!VAPID_PUBLIC_KEY) {
        if (mounted) setState("unconfigured");
        return;
      }
      if (Notification.permission === "denied") {
        if (mounted) setState("denied");
        return;
      }
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = registration ? await registration.pushManager.getSubscription() : null;
      if (subscription) {
        // Self-heal: a local subscription may exist while the server has
        // no row (subscribe saves failed before 25 Dec 2026, yet the UI
        // showed "on" and clicking would only disable). Re-save silently
        // so admin count and sending match what the reader sees.
        const json = subscription.toJSON();
        if (json.endpoint && json.keys?.p256dh && json.keys?.auth) {
          await saveSubscription("POST", json).catch(() => undefined);
        }
      }
      if (mounted) setState(subscription ? "on" : "off");
    };
    // Deferred like the cookie banner: state updates stay out of the
    // synchronous effect body.
    const timer = setTimeout(() => {
      void check();
    }, 0);
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, []);

  const enable = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "off");
        return;
      }
      // Register explicitly instead of only awaiting serviceWorker.ready:
      // ready never resolves if registration failed or never ran.
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const applicationServerKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
      let subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        // A subscription created under a different VAPID key makes
        // subscribe() throw InvalidStateError; drop it and re-subscribe.
        const existingKey = subscription.options.applicationServerKey;
        const sameKey =
          existingKey !== null &&
          existingKey.byteLength === applicationServerKey.byteLength &&
          new Uint8Array(existingKey).every(
            (byte, index) => byte === applicationServerKey[index],
          );
        if (!sameKey) {
          await subscription.unsubscribe();
          subscription = null;
        }
      }
      subscription ??= await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        throw new Error("browser returned an incomplete subscription");
      }
      await saveSubscription("POST", json);
      setState("on");
      setMessage("Notifications on. We will tell you when a new guide is published.");
      onSubscribed?.();
    } catch (error) {
      console.error("push enable failed", error);
      setMessage(
        `Could not switch notifications on (${errorDetail(error)}). Please try again.`,
      );
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = registration ? await registration.pushManager.getSubscription() : null;
      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe();
        await saveSubscription("DELETE", { endpoint });
      }
      setState("off");
      setMessage("Notifications off.");
    } catch (error) {
      console.error("push disable failed", error);
      setMessage(
        `Could not switch notifications off (${errorDetail(error)}). Please try again.`,
      );
    } finally {
      setBusy(false);
    }
  };

  if (state === "checking" || state === "unsupported" || state === "unconfigured") {
    if (compact) return null;
    return (
      <p className="text-sm leading-relaxed text-ink-3">
        Browser notifications are not available on this device yet.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy || state === "denied"}
          onClick={() => void (state === "on" ? disable() : enable())}
          aria-pressed={state === "on"}
          className={
            state === "on"
              ? "btn btn-primary !py-2 !px-3 text-sm"
              : "btn btn-ghost !py-2 !px-3 text-sm"
          }
        >
          {busy ? "Working…" : state === "on" ? "Notifications on" : "Get notified about new guides"}
        </button>
        {state === "denied" && (
          <span className="text-sm text-ink-2">
            Notifications are blocked in your browser settings.
          </span>
        )}
      </div>
      {message && <p className="mt-2 text-sm font-medium">{message}</p>}
    </div>
  );
}
