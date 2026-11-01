// Fine-pointer helpers for the v2 cursor details (gates pebble, card label,
// price plate tilt). They only run where a mouse or trackpad hovers.
import { useSyncExternalStore } from "react";

export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/** The gates pebble also needs room: tablets and up. */
export const FINE_POINTER_WIDE = "(hover: hover) and (pointer: fine) and (min-width: 48rem)";

/** Follows a media query after hydration; false on the server. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Linear interpolation used by every eased follower (factor 0.12). */
export const LERP = 0.12;
