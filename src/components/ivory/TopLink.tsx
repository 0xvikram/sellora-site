"use client";

import { prefersReducedMotion } from "@/lib/motion";

/** Back to the top of the page, smoothly (instantly under reduced motion); keyboard users land at the start. */
export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  document.querySelector<HTMLElement>("#main, main")?.focus({ preventScroll: true });
}

/** "Top ↑" in the footer. */
export function TopLink({ className }: { className?: string }) {
  return (
    <a
      href="#top"
      className={className}
      data-magnet=""
      onClick={(e) => {
        e.preventDefault();
        scrollToTop();
      }}
    >
      Top <span aria-hidden="true">↑</span>
    </a>
  );
}
