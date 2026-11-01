"use client";

import { useEffect, useState } from "react";
import { CLOCK_FALLBACK, clockText } from "@/lib/studio-clock";

/**
 * The footer's live studio clock. The server HTML (and the first client
 * render) holds a stable line, so hydration always matches; after mount it
 * becomes the live line and updates on each minute. Plain text, no live
 * region: a screen reader reads it when it gets there, never on a tick.
 */
export function StudioClock({ className }: { className?: string }) {
  const [text, setText] = useState(CLOCK_FALLBACK);
  useEffect(() => {
    const tick = () => setText(clockText(new Date()));
    tick();
    let interval = 0;
    const toNextMinute = 60_000 - (Date.now() % 60_000);
    const timeout = window.setTimeout(() => {
      tick();
      interval = window.setInterval(tick, 60_000);
    }, toNextMinute);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);
  return (
    <p className={className} data-clock="">
      {text}
    </p>
  );
}
