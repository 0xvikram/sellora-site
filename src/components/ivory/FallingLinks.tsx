"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/*
 * The footer's falling links (ivory, fine pointers only, never under
 * reduced motion). Hovering a footer link marked [data-fall] with a mouse
 * detaches it as a chip that drops onto the giant "Pebblon" and lands on
 * the letters' top contour, or on links that fell before. The fallen chip
 * is a real link (same href); the link's own slot stays, outlined dashed,
 * and stays clickable, so nothing shifts. Each link falls once until
 * Reset, which flies every chip back into its slot. Keyboard focus never
 * makes a link fall.
 *
 * The motion: a 120 ms lift (4px up, a slight tilt), then gravity with a
 * gentle air drag (600-900 ms down), one or two damped bounces, a settle
 * toward the contour's slope (at most ±12°), then sleep. Physics run at a
 * fixed 120 Hz and are interpolated per frame; chips are moved by
 * translate3d + rotate only (will-change only while moving); collisions
 * are corrected over a few steps, never popped. The pile stays low: a
 * chip that would rest more than 1.5 chip heights above the letters slides
 * off to the lowest nearby spot. The loop sleeps when nothing moves, and
 * pauses while the footer is off screen or the tab is hidden.
 */

const QUERY = "(hover: hover) and (pointer: fine)";
const STEP = 1 / 120;
const G = 2600; // px/s²
const DRAG = 1.5; // 1/s
const LIFT = 0.12; // s
const MAX_TILT = 12; // deg
const PILE = 1.5; // chip heights above the letters
const TONES = ["emerald", "vermilion", "ivory"] as const;
// The wordmark's geometry (FooterMark.tsx): viewBox and the pebble.
const VB = { x: 68, y: -1100, w: 3446, h: 1112 }; // +20 right: WebKit sets the text ~9 units wider than Chromium
const PEBBLE_BODY =
  "M236 96 C 318 92, 368 176, 366 276 C 364 372, 312 432, 236 432 C 160 432, 112 374, 112 282 C 112 182, 160 100, 236 96 Z";
const PEBBLE = { x: 58, y: -1196.8, s: 1.15 };

type Phase = "lift" | "fall" | "settle" | "rest";
type Chip = {
  el: HTMLAnchorElement;
  src: HTMLAnchorElement;
  w: number;
  h: number;
  x: number;
  y: number;
  a: number;
  px: number;
  py: number;
  pa: number;
  vx: number;
  vy: number;
  ta: number;
  sx: number;
  sy: number;
  tilt: number;
  phase: Phase;
  t: number;
  bounces: number;
  slides: number;
  /** While sliding off a too-high spot: where it is heading. */
  slideTo: number | null;
};

export function FallingLinks() {
  const ref = useRef<HTMLButtonElement>(null);
  const [fallen, setFallen] = useState(0);
  const api = useRef<{ reset: () => void } | null>(null);

  useEffect(() => {
    const button = ref.current;
    const root = button?.closest<HTMLElement>(".ivf");
    const svg = root?.querySelector<SVGSVGElement>(".ivf-word");
    if (!button || !root || !svg || !window.matchMedia(QUERY).matches || prefersReducedMotion()) return;

    const chips: Chip[] = [];
    let contour = new Float32Array(0); // per container px column: the letters' top (container y)
    let capTop = 0;
    let frame = 0;
    let last = 0;
    let acc = 0;
    let visible = true;
    let live = true;

    // ---- The letters' top contour, rasterised at the rendered size. ----
    const measure = () => {
      const rr = root.getBoundingClientRect();
      const sr = svg.getBoundingClientRect();
      const w = Math.max(1, Math.round(sr.width));
      const h = Math.max(1, Math.round(sr.height));
      const s = sr.width / VB.w;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      contour = new Float32Array(Math.ceil(rr.width) + 1);
      const floor = sr.bottom - rr.top;
      contour.fill(floor);
      if (!ctx) return;
      ctx.setTransform(s, 0, 0, s, -VB.x * s, -VB.y * s);
      const text = svg.querySelector("text");
      const fam = text ? getComputedStyle(text).fontFamily : "sans-serif";
      ctx.font = `800 1000px ${fam}`;
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "-40px";
      ctx.fillText("Pebblon", 0, 0);
      ctx.transform(PEBBLE.s, 0, 0, PEBBLE.s, PEBBLE.x, PEBBLE.y);
      ctx.fill(new Path2D(PEBBLE_BODY));
      const data = ctx.getImageData(0, 0, w, h).data;
      const ox = sr.left - rr.left;
      const oy = sr.top - rr.top;
      for (let col = 0; col < w; col++) {
        for (let row = 0; row < h; row++) {
          if (data[(row * w + col) * 4 + 3] > 128) {
            const cx = Math.round(ox + col);
            if (cx >= 0 && cx < contour.length) contour[cx] = oy + row;
            break;
          }
        }
      }
      capTop = oy + (VB.y * -1 - 700) * s;
    };

    // ---- The surface under a span: letters and resting chips. ----
    const surface = (x0: number, x1: number, self: Chip) => {
      let top = Infinity;
      const a = Math.max(0, Math.floor(x0));
      const b = Math.min(contour.length - 1, Math.ceil(x1));
      for (let i = a; i <= b; i++) top = Math.min(top, contour[i]);
      for (const o of chips) {
        // Chips at rest or settling below this one are ground (two landing
        // at once stack; neither lifts the other).
        if (o === self || (o.phase !== "rest" && o.phase !== "settle") || o.y <= self.y) continue;
        if (o.x + o.w / 2 > x0 && o.x - o.w / 2 < x1) top = Math.min(top, o.y - o.h / 2);
      }
      return top;
    };
    const letters = (x0: number, x1: number) => {
      let top = Infinity;
      for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(contour.length - 1, Math.ceil(x1)); i++) top = Math.min(top, contour[i]);
      return top;
    };
    const slope = (c: Chip) => {
      const l = surface(c.x - c.w / 2, c.x - c.w / 2 + 6, c);
      const r = surface(c.x + c.w / 2 - 6, c.x + c.w / 2, c);
      const deg = (Math.atan2(r - l, c.w) * 180) / Math.PI;
      return Math.max(-MAX_TILT, Math.min(MAX_TILT, deg + c.tilt));
    };
    /** The lowest place to rest near `x` (the most room above the letters). */
    const lowest = (c: Chip) => {
      let best = c.x;
      let bestTop = -Infinity;
      for (let x = c.w / 2 + 8; x < contour.length - c.w / 2 - 8; x += 8) {
        const top = surface(x - c.w / 2, x + c.w / 2, c);
        const score = top - Math.abs(x - c.x) * 0.02;
        if (score > bestTop) {
          bestTop = score;
          best = x;
        }
      }
      return best;
    };

    // ---- One fixed step. ----
    const step = (c: Chip, dt: number) => {
      c.px = c.x;
      c.py = c.y;
      c.pa = c.a;
      c.t += dt;
      if (c.phase === "lift") {
        const k = Math.min(1, c.t / LIFT);
        const e = 1 - (1 - k) * (1 - k);
        c.y = c.sy - 4 * e;
        c.a = c.tilt * 0.5 * e;
        if (k >= 1) {
          c.phase = "fall";
          c.vy = 0;
        }
        return;
      }
      if (c.phase === "fall") {
        c.vy += G * dt;
        if (c.slideTo === null) c.vx *= 1 - DRAG * dt;
        else if (Math.abs(c.slideTo - c.x) < 4) {
          c.x = c.slideTo;
          c.vx = 0;
          c.slideTo = null;
        }
        c.vy *= 1 - DRAG * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += (c.tilt - c.a) * Math.min(1, 3 * dt);
        c.x = Math.max(c.w / 2, Math.min(contour.length - c.w / 2, c.x));
      }
      const sup = surface(c.x - c.w / 2, c.x + c.w / 2, c);
      const pen = c.y + c.h / 2 - sup;
      if (c.phase === "fall" && pen >= 0 && c.slideTo !== null) {
        // Sliding across the pile: ride its top until clear of it.
        c.y -= pen;
        c.vy = Math.min(c.vy, 0);
        return;
      }
      if (c.phase === "fall" && pen >= 0) {
        // Corrected over a few steps, not in one pop.
        c.y -= pen * 0.5;
        if (c.vy > 300 && c.bounces < 2) {
          c.vy = -c.vy * (c.bounces === 0 ? 0.3 : 0.18);
          c.bounces += 1;
        } else {
          c.vy = 0;
          c.vx *= 0.4;
          c.phase = "settle";
          c.ta = slope(c);
        }
        return;
      }
      if (c.phase === "settle") {
        if (pen > 0) c.y -= pen * 0.5;
        else if (pen < -0.5) {
          // The ground moved away (a slide): fall again.
          c.phase = "fall";
          return;
        }
        c.x += c.vx * dt;
        c.vx *= 1 - 8 * dt;
        c.a += (c.ta - c.a) * Math.min(1, 10 * dt);
        if (Math.abs(c.ta - c.a) < 0.15 && Math.abs(pen) < 0.5 && Math.abs(c.vx) < 2) {
          // Too high above the letters: slide off to a lower spot.
          const limit = letters(c.x - c.w / 2, c.x + c.w / 2) - PILE * c.h;
          if (c.y - c.h / 2 < limit && c.slides < 10) {
            const to = lowest(c);
            c.slides += 1;
            c.slideTo = to;
            // Get there in about 0.45 s, then drop.
            c.vx = Math.max(-1600, Math.min(1600, (to - c.x) / 0.45));
            c.vy = -80;
            c.bounces = 1;
            c.phase = "fall";
            return;
          }
          c.y = sup - c.h / 2;
          c.a = c.ta;
          c.phase = "rest";
          c.el.style.willChange = "";
          c.el.setAttribute("data-resting", "");
          c.el.dataset.limit = String(Math.round(letters(c.x - c.w / 2, c.x + c.w / 2) - PILE * c.h));
        }
      }
    };

    const render = (c: Chip, alpha: number) => {
      const x = c.px + (c.x - c.px) * alpha;
      const y = c.py + (c.y - c.py) * alpha;
      const a = c.pa + (c.a - c.pa) * alpha;
      c.el.style.transform = `translate3d(${(x - c.w / 2).toFixed(2)}px, ${(y - c.h / 2).toFixed(2)}px, 0) rotate(${a.toFixed(2)}deg)`;
    };

    const loop = (now: number) => {
      frame = 0;
      if (!live || !visible || document.hidden) {
        last = 0;
        return;
      }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : STEP;
      last = now;
      acc += dt;
      const moving = chips.filter((c) => c.phase !== "rest");
      while (acc >= STEP) {
        for (const c of moving) step(c, STEP);
        acc -= STEP;
      }
      const alpha = acc / STEP;
      for (const c of moving) render(c, alpha);
      if (chips.some((c) => c.phase !== "rest")) frame = requestAnimationFrame(loop);
      else last = 0;
    };
    const wake = () => {
      if (!frame && live) frame = requestAnimationFrame(loop);
    };

    // ---- Drop a link. ----
    const drop = (src: HTMLAnchorElement) => {
      if (src.hasAttribute("data-fallen")) return;
      if (!contour.length) measure();
      const rr = root.getBoundingClientRect();
      const lr = src.getBoundingClientRect();
      const el = document.createElement("a");
      el.href = src.getAttribute("href") ?? "#";
      if (src.target) el.target = src.target;
      if (src.rel) el.rel = src.rel;
      el.className = `ivf-chip ivf-chip-${TONES[chips.length % TONES.length]}`;
      el.textContent = (src.innerText || src.textContent || "").replace(/\s*\(opens in a new tab\)/, "").trim();
      // The slot keeps the accessible link; the chip is for the pointer.
      el.setAttribute("aria-hidden", "true");
      el.tabIndex = -1;
      el.style.willChange = "transform";
      root.appendChild(el);
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const sx = lr.left - rr.left + lr.width / 2;
      const sy = lr.top - rr.top + lr.height / 2;
      const tilt = (Math.random() * 2 - 1) * 6;
      const c: Chip = {
        el,
        src,
        w,
        h,
        x: sx,
        y: sy,
        a: 0,
        px: sx,
        py: sy,
        pa: 0,
        vx: (Math.random() * 2 - 1) * 40,
        vy: 0,
        ta: 0,
        sx,
        sy,
        tilt,
        phase: "lift",
        t: 0,
        bounces: 0,
        slides: 0,
        slideTo: null,
      };
      render(c, 1);
      chips.push(c);
      src.setAttribute("data-fallen", "");
      setFallen(chips.length);
      wake();
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[data-fall]");
      if (a && root.contains(a)) drop(a);
    };

    const reset = () => {
      const rr = root.getBoundingClientRect();
      for (const c of chips.splice(0)) {
        const lr = c.src.getBoundingClientRect();
        const tx = lr.left - rr.left;
        const ty = lr.top - rr.top;
        c.el.style.willChange = "transform";
        c.el.style.transition = "transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1)";
        c.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(0deg)`;
        const done = () => {
          c.el.remove();
          c.src.removeAttribute("data-fallen");
        };
        c.el.addEventListener("transitionend", done, { once: true });
        window.setTimeout(done, 600);
      }
      setFallen(0);
    };
    api.current = { reset };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((en) => en.isIntersecting);
      if (visible) wake();
    });
    io.observe(root);
    const onVisibility = () => {
      if (!document.hidden) wake();
    };
    // A new width moves the letters: the links go home.
    let lastWidth = root.getBoundingClientRect().width;
    const ro = new ResizeObserver(() => {
      const w = root.getBoundingClientRect().width;
      if (Math.abs(w - lastWidth) < 1) return;
      lastWidth = w;
      for (const c of chips.splice(0)) {
        c.el.remove();
        c.src.removeAttribute("data-fallen");
      }
      setFallen(0);
      contour = new Float32Array(0);
    });
    ro.observe(root);
    document.fonts?.ready.then(() => live && measure());
    root.addEventListener("pointerover", onEnter);
    document.addEventListener("visibilitychange", onVisibility);
    root.setAttribute("data-fall-on", "");
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      root.removeEventListener("pointerover", onEnter);
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeAttribute("data-fall-on");
      for (const c of chips.splice(0)) {
        c.el.remove();
        c.src.removeAttribute("data-fallen");
      }
      api.current = null;
      void capTop;
    };
  }, []);

  return (
    <button ref={ref} type="button" className="ivf-reset" hidden={fallen === 0} onClick={() => api.current?.reset()}>
      Reset links
    </button>
  );
}
