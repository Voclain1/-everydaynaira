"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { IconMoon, IconSun, IconSystem } from "./Icons";

/**
 * Floating theme switcher: System / Light / Dark.
 *
 * Desktop shows the full segmented pill. Mobile (<lg) collapses to a
 * single button showing the current choice so it covers as little of
 * the screen as possible; tapping it expands the other two options,
 * and it collapses again after a choice, an outside tap, or Escape.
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
  const [expanded, setExpanded] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Mobile expanded state: collapse on an outside tap or Escape.
  useEffect(() => {
    if (!expanded) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setExpanded(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setExpanded(false);
      toggleRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  function choose(next: ThemePreference) {
    setExpanded(false);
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

  const current = OPTIONS.find((option) => option.value === preference) ?? OPTIONS[0];
  const CurrentIcon = current.Icon;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label="Colour theme"
      className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+5.9rem)] z-40 flex items-center gap-1 rounded-full border border-line bg-card/90 p-1 shadow-[0_10px_30px_rgb(0_0_0/0.18)] backdrop-blur-md lg:right-6 lg:bottom-6"
    >
      {/* Mobile only: one collapsed button showing the current choice. */}
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={expanded}
        aria-controls="theme-switcher-options"
        aria-label={`Colour theme: ${current.label.replace(" theme", "")}. Tap to change theme`}
        title="Change theme"
        onClick={() => setExpanded((open) => !open)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-lime text-on-lime transition-colors lg:hidden"
      >
        <CurrentIcon size={18} />
      </button>
      <div
        id="theme-switcher-options"
        className={`${expanded ? "flex" : "hidden"} items-center gap-1 lg:flex`}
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
              // On mobile the toggle already shows the active choice, so
              // expanding reveals only the other two; desktop shows all.
              className={`h-10 w-10 items-center justify-center rounded-full transition-colors ${
                active
                  ? "hidden bg-lime text-on-lime lg:flex"
                  : "flex text-ink-2 hover:bg-paper-2 hover:text-ink"
              }`}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
