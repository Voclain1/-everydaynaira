"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowser } from "@/lib/supabase/client";

/**
 * Google sign-in via Google Identity Services (GIS) + Supabase
 * signInWithIdToken. The Google popup runs on our own origin, so the
 * reader never sees a supabase.co URL — unlike the old
 * signInWithOAuth redirect flow, which this replaces.
 *
 * The client ID is a public identifier (not a secret). It comes from
 * NEXT_PUBLIC_GOOGLE_CLIENT_ID so it can be rotated in Vercel without a
 * code change; the fallback keeps sign-in working before that env var
 * is set. The matching Authorized JavaScript origin
 * (https://www.everydaynaira.com) must be listed on this OAuth client
 * in Google Cloud Console, and the same client ID must be enabled for
 * the Google provider in the Supabase dashboard.
 */
const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  "455552473716-j380dvnh8q2ldhm7hss3npckk7b78mi6.apps.googleusercontent.com";

const GIS_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

type GoogleCredentialResponse = { credential?: string };

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    nonce: string;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    ux_mode?: "popup" | "redirect";
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: "standard" | "icon";
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      text?: "signin_with" | "signup_with" | "continue_with" | "signin";
      shape?: "rectangular" | "pill" | "circle" | "square";
      logo_alignment?: "left" | "center";
      width?: number;
    },
  ) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleAccountsId } };
  }
}

let gisScriptPromise: Promise<void> | null = null;

function loadGisScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gisScriptPromise) return gisScriptPromise;
  gisScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    const timer = window.setTimeout(() => reject(new Error("GIS load timed out")), 10_000);
    script.onload = () => {
      window.clearTimeout(timer);
      if (window.google?.accounts?.id) resolve();
      else reject(new Error("GIS loaded without accounts.id"));
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error("GIS script failed to load"));
    };
    document.head.appendChild(script);
  });
  // Allow a later mount to retry after a blocked/failed load.
  gisScriptPromise.catch(() => {
    gisScriptPromise = null;
  });
  return gisScriptPromise;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function GoogleSignInButton({
  mode,
  next,
  onError,
}: {
  mode: "sign-in" | "sign-up";
  next: string;
  onError: (message: string) => void;
}) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "unavailable" | "busy">("loading");
  const [attempt, setAttempt] = useState(0);
  // Keep the latest callbacks/values without re-initialising GIS.
  const latest = useRef({ next, onError, router });
  useEffect(() => {
    latest.current = { next, onError, router };
  });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // Nonce: Google receives the SHA-256 hash, Supabase receives
        // the raw value and checks it against the ID token claim.
        const rawNonce = crypto.randomUUID();
        const hashedNonce = await sha256Hex(rawNonce);
        await loadGisScript();
        if (cancelled || !containerRef.current || !window.google) return;

        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: hashedNonce,
          auto_select: false,
          cancel_on_tap_outside: true,
          ux_mode: "popup",
          callback: async (response) => {
            const { next: target, onError: report, router: nav } = latest.current;
            if (!response.credential) {
              report("Google did not return a sign-in token. Please use email below.");
              return;
            }
            const client = getSupabaseBrowser();
            if (!client) {
              report("Accounts are not set up yet. Please use email below.");
              return;
            }
            setState("busy");
            const { error } = await client.auth.signInWithIdToken({
              provider: "google",
              token: response.credential,
              nonce: rawNonce,
            });
            if (error) {
              report(error.message);
              // Fresh nonce for the next try — a consumed nonce must
              // not be replayed.
              setState("loading");
              setAttempt((value) => value + 1);
              return;
            }
            nav.push(target);
            nav.refresh();
          },
        });

        const width = Math.min(400, Math.max(200, containerRef.current.clientWidth || 320));
        containerRef.current.replaceChildren();
        window.google.accounts.id.renderButton(containerRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: mode === "sign-up" ? "signup_with" : "signin_with",
          shape: "rectangular",
          logo_alignment: "left",
          width,
        });
        if (!cancelled) setState("ready");
      } catch {
        // GIS blocked (ad blocker, network, origin not authorised):
        // show a plain note and leave email/password as the way in.
        // Deliberately no silent fallback to redirect OAuth, which
        // would expose the supabase.co URL this flow exists to hide.
        if (!cancelled) setState("unavailable");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mode, attempt]);

  if (state === "unavailable") {
    return (
      <p className="border border-line bg-paper-2 p-4 text-sm leading-relaxed text-ink-2" role="note">
        Google sign-in could not load on this device or network. Please use your email and
        password below instead.
      </p>
    );
  }

  return (
    <div>
      <div className="relative min-h-11 w-full">
        <div
          ref={containerRef}
          className="flex min-h-11 w-full items-center justify-center"
          aria-label={mode === "sign-up" ? "Sign up with Google" : "Sign in with Google"}
        />
        {state === "loading" && (
          <p
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-ink-3"
            aria-live="polite"
          >
            Loading Google sign-in…
          </p>
        )}
      </div>
      {state === "busy" && (
        <p className="mt-2 text-center text-sm text-ink-3" aria-live="polite">
          Signing you in…
        </p>
      )}
    </div>
  );
}
