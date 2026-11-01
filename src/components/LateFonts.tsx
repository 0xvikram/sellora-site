"use client";

import { useEffect } from "react";

/**
 * Sets [data-late-fonts] on <html> once the page has loaded. The giant
 * condensed titles and the type ring only switch to Archivo then, so its
 * 88 KB variable file is requested after the hero poster (the LCP), not
 * beside it. Those words are all below the fold, so the swap never shows
 * and never shifts anything on screen.
 */
export function LateFonts() {
  useEffect(() => {
    const root = document.documentElement;
    const go = () => {
      root.setAttribute("data-late-fonts", "");
      // [data-late-fonts-ready] once Archivo has actually arrived (or 3 s
      // have passed): the ivory hero words wait for it, so they appear in
      // their own face instead of swapping (and shifting) on screen.
      const family = getComputedStyle(root).getPropertyValue("--font-archivo").trim();
      const ready = () => root.setAttribute("data-late-fonts-ready", "");
      const fallback = window.setTimeout(ready, 3000);
      if (!family || !document.fonts?.load) return ready();
      document.fonts
        .load(`800 16px ${family}`)
        .catch(() => undefined)
        .finally(() => {
          window.clearTimeout(fallback);
          ready();
        });
    };
    if (document.readyState === "complete") {
      const t = window.setTimeout(go, 0);
      return () => window.clearTimeout(t);
    }
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);
  return null;
}
