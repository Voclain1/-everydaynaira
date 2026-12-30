"use client";

import { useState } from "react";

/** Copy button for the press page's copy-and-paste board block. */
export function CopySnippet({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={copy}
        className="border border-ink bg-lime px-4 py-2 text-sm font-bold text-on-lime hover:underline underline-offset-4"
      >
        {state === "copied" ? "Copied" : "Copy the block"}
      </button>
      <span aria-live="polite" className="text-sm text-ink-2">
        {state === "copied"
          ? "Ready to paste where you want the board to show."
          : state === "failed"
            ? "Copying did not work here — select the text in the box and copy it by hand."
            : ""}
      </span>
    </span>
  );
}
