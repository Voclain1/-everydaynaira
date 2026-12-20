"use client";

import { useSyncExternalStore } from "react";
import { IconMoon, IconSun, IconSystem } from "./Icons";

/**
 * Floating theme switcher: System / Light / Dark segmented pill.
 *
 * The choice persists in localStorage ("everydaynaira-theme");
 * "system" follows the OS and keeps following it live. First paint
 * is handled by the inline script in app/layout.tsx, which sets
 * data-theme before CSS applies, so there is no flash. This
 * component only reflects and changes that state.
 */

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "everydaynaira-theme";
const EVENT = "everydaynaira-theme-change";

function readPreference(): ThemePreference {
  if (typeof document === "undefined") return "system";
  const value = document.documentElement.dataset.themePreference;
  return value === "light" || value === "dark" ? value : "system";
}

function applyPreference(preference: ThemePreference) {
  const root = document.documentElement;
  const resolved =
    preference === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : preference;
  root.dataset.theme = resolved;
  root.dataset.themePreference = preference;
  root.style.colorScheme = resolved;
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onMedia = () => {
    if (readPreference() === "system") applyPreference("system");
    onChange();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    const value = e.newValue;
    applyPreference(value === "light" || value === "dark" ? value : "system");
    onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  media.addEventListener("change", onMedia);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    media.removeEventListener("change", onMedia);
  };
}

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof IconSun }[] = [
  { value: "system", label: "System theme", Icon: IconSystem },
  { value: "light", label: "Light theme", Icon: IconSun },
  { value: "dark", label: "Dark theme", Icon: IconMoon },
];

export function ThemeSwitcher() {
  const preference = useSyncExternalStore(subscribe, readPreference, () => "system" as ThemePreference);

  function choose(next: ThemePreference) {
    const root = document.documentElement;
    root.classList.add("theme-anim");
    window.setTimeout(() => root.classList.remove("theme-anim"), 300);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode etc.: the choice still applies for this visit.
    }
    applyPreference(next);
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+5.9rem)] z-40 flex items-center gap-1 rounded-full border border-line bg-card/90 p-1 shadow-[0_10px_30px_rgb(0_0_0/0.18)] backdrop-blur-md lg:right-6 lg:bottom-6"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = preference === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={label}
            onClick={() => choose(value)}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              active ? "bg-lime text-on-lime" : "text-ink-2 hover:bg-paper-2 hover:text-ink"
            }`}
          >
            <Icon size={18} />
          </button>
        );
      })}
    </div>
  );
}
