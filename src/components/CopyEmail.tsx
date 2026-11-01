"use client";

import { useEffect, useRef, useState } from "react";
import { PALETTE } from "@/lib/tokens";

/**
 * The email as a large mono mailto link with a Copy button. Copy uses the
 * Clipboard API; where that is missing or refused, it selects the address
 * so the visitor can copy it by hand. The label changes to "Copied" (or
 * "Selected") for two seconds, and a separate status region announces it,
 * so the button's own name stays stable.
 */
export function CopyEmail({ email }: { email: string }) {
  const textRef = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"idle" | "copied" | "selected">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(t);
  }, [state]);

  function selectText() {
    const node = textRef.current;
    const sel = window.getSelection();
    if (!node || !sel) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    sel.removeAllRanges();
    sel.addRange(range);
    setState("selected");
  }

  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("no clipboard");
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      selectText();
    }
  }

  // Ivory: the pebble cursor reads "Copy" over the address and the button,
  // and a pointer click on the address copies it (keyboard Enter still
  // opens the mail app).
  const cursor = PALETTE === "ivory" ? (state === "copied" ? "Copied ✓" : "Copy") : undefined;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <a
        href={`mailto:${email}`}
        data-cursor={cursor}
        onClick={(e) => {
          if (!cursor || e.detail === 0 || !document.documentElement.hasAttribute("data-cursor-on")) return;
          e.preventDefault();
          void copy();
        }}
        className="font-mono text-[clamp(1.125rem,2.2vw,1.625rem)] leading-tight break-all text-ink underline decoration-line-2 decoration-1 underline-offset-[8px] transition-colors duration-200 hover:decoration-ink"
      >
        <span ref={textRef}>{email}</span>
      </a>
      <button
        type="button"
        onClick={copy}
        data-cursor={cursor}
        aria-label="Copy email address"
        className="inline-flex min-h-11 min-w-[6rem] items-center justify-center rounded-control border border-control px-4 font-mono text-[13px] text-ink transition-colors duration-200 hover:border-ink"
      >
        {state === "copied" ? "Copied" : state === "selected" ? "Selected" : "Copy"}
      </button>
      <span role="status" className="sr-only">
        {state === "copied"
          ? "Email address copied"
          : state === "selected"
            ? "Email address selected; press Command or Control C to copy"
            : ""}
      </span>
    </div>
  );
}
