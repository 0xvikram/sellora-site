"use client";

import { Fragment, useEffect, useState } from "react";

/*
 * Demo C's scroll motion (src/app/demo/demo.css, "Ink motion"): marks
 * html[data-ink-motion] once it runs, and only then do [data-rv] blocks
 * start hidden, so the page never depends on this script to show its
 * words. Each [data-rv] gets [data-in] when it scrolls into view; each
 * [data-count] inside counts up to its own value. Reduced motion: nothing
 * runs, everything is simply there.
 */
export function InkMotion() {
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const root = document.documentElement;
    const blocks = [...document.querySelectorAll<HTMLElement>(".dm-c [data-rv]")];
    // Anything already on screen at load shows at once, without a replay.
    const inView = (el: HTMLElement) => el.getBoundingClientRect().top < window.innerHeight * 0.92;
    for (const el of blocks) if (inView(el)) el.setAttribute("data-in", "");
    root.setAttribute("data-ink-motion", "");

    const count = (el: HTMLElement) => {
      const end = Number(el.dataset.count);
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1200);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      };
      el.textContent = "0";
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.setAttribute("data-in", "");
          el.querySelectorAll<HTMLElement>("[data-count]").forEach(count);
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    for (const el of blocks) if (!el.hasAttribute("data-in")) io.observe(el);
    return () => {
      io.disconnect();
      root.removeAttribute("data-ink-motion");
    };
  }, []);
  return null;
}

/**
 * A heading's words, each in its own clip box so it can rise into view.
 * The spaces sit between the boxes: inside an inline-block a trailing
 * space collapses and the words would touch.
 */
export function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="rv-w">
            <span className="rv-wi" style={{ "--i": i } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

type Review = { name: string; quote: string };

/**
 * All the reviews, one large at a time: it moves on every 6 s, pauses
 * while hovered or focused (and never moves under reduced motion); the
 * names below pick one. Screen readers get every review as a plain list.
 */
export function ReviewsRotator({ reviews }: { reviews: readonly Review[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % reviews.length), 6000);
    return () => window.clearInterval(id);
  }, [paused, reviews.length]);

  const r = reviews[i];
  return (
    <div
      className="c-rot"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ul className="sr-only">
        {reviews.map((x) => (
          <li key={x.name}>
            “{x.quote}” {x.name}
          </li>
        ))}
      </ul>
      <figure className="c-quote" aria-hidden="true">
        <blockquote key={r.name} className="c-quote-in">
          “{r.quote}”
        </blockquote>
      </figure>
      <div className="c-names">
        {reviews.map((x, n) => (
          <button key={x.name} type="button" aria-pressed={n === i} aria-label={`Show the review by ${x.name}`} onClick={() => setI(n)}>
            {x.name}
            {n === i && !paused ? <span className="c-bar" key={`bar-${i}`} /> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
