// Shared motion values. UI transitions are 0.1 to 0.3s on EASE_UI; the
// film-like moves (H1 rise, hairline draw, counters) are slower.

/** Stripe's UI ease-out. */
export const EASE_UI = "cubic-bezier(0.25, 1, 0.5, 1)";

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
