"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/*
 * One film of the home page: a top-down Flow clip on a flat ground,
 * graded so its edges are the section's own ground. Desktop (64rem,
 * landscape, motion allowed, no Save-Data) gets the video over its
 * poster; it mounts after page load and pauses off screen. Phones and
 * portrait screens get a 6:5 still (`<name>-phone.jpg`), no video.
 * Loops are cut from the clip itself, never cross-faded; a film whose
 * work builds up (`once`) plays through once and stops on its last frame.
 */

const DESKTOP_QUERY = "(min-width: 64rem) and (min-aspect-ratio: 5 / 4)";
const PHONE_MEDIA = "(max-width: 63.99rem), (max-aspect-ratio: 1249 / 1000)";
const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const queries = [MOTION_QUERY, DESKTOP_QUERY].map((q) => window.matchMedia(q));
  for (const mq of queries) mq.addEventListener("change", onChange);
  return () => {
    for (const mq of queries) mq.removeEventListener("change", onChange);
  };
}
function getSnapshot() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return window.matchMedia(MOTION_QUERY).matches && window.matchMedia(DESKTOP_QUERY).matches && !saveData;
}
const getServerSnapshot = () => false;

export function Film({
  name,
  alt,
  priority = false,
  phone = true,
  once = false,
  className,
}: {
  /** File stem in /public/media. */
  name: string;
  alt: string;
  priority?: boolean;
  /** false: phones get the 16:9 poster too (square crops in demo B). */
  phone?: boolean;
  /** Play once and hold the last frame (each time it comes into view), instead of looping. */
  once?: boolean;
  className?: string;
}) {
  const allowed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [loaded, setLoaded] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const base = `/media/${name}`;

  useEffect(() => {
    if (!allowed) return;
    if (document.readyState === "complete") {
      const id = window.setTimeout(() => setLoaded(true), 0);
      return () => window.clearTimeout(id);
    }
    const onLoad = () => setLoaded(true);
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, [allowed]);

  useEffect(() => {
    const el = boxRef.current;
    if (!allowed || !el) return;
    const io = new IntersectionObserver((entries) => setOnScreen(entries.some((e) => e.isIntersecting)), {
      rootMargin: "25% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [allowed]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (onScreen) video.play().catch(() => undefined);
    else video.pause();
  }, [onScreen, loaded]);

  return (
    <div ref={boxRef} className={cn("dm-film", className)} data-film={name}>
      <picture>
        {phone ? <source media={PHONE_MEDIA} srcSet={`${base}-phone.jpg`} width={960} height={800} /> : null}
        <img
          src={`${base}-poster.jpg`}
          width={1920}
          height={1080}
          alt={alt}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
        />
      </picture>
      {allowed && loaded && (onScreen || priority) ? (
        <video ref={videoRef} muted loop={!once} playsInline autoPlay preload="auto" poster={`${base}-poster.jpg`} width={1920} height={1080} aria-hidden="true" tabIndex={-1}>
          <source src={`${base}.webm`} type="video/webm" />
          <source src={`${base}.mp4`} type="video/mp4" />
        </video>
      ) : null}
    </div>
  );
}
