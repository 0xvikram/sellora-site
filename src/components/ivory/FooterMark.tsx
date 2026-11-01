"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { FINE_POINTER, LERP } from "@/lib/pointer";

/*
 * The footer's giant "Sellora": Figtree 800, -0.04em, in one SVG whose
 * viewBox is the word's own ink box (measured: 2881 x 724 units at 1000,
 * the "S" from x 35 to 567), so it runs exactly edge to edge at any width
 * with nothing distorted, plus room above for the BrandMark pebble (ivory)
 * perched on the "S" with its tag. The pebble blinks every few seconds,
 * waves its tag arm while the footer is hovered or focused (CSS), and on
 * fine pointers its eyes follow the pointer a little. Reduced motion:
 * all still. Decorative: the © line names the studio.
 */
const EYE_X = 242; // the eyes' centre in the pebble's own units
const EYE_Y = 214;
const PEBBLE = { x: 25, y: -1200.8, s: 1.15 };

export function FooterMark() {
  const svgRef = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const eyes = eyesRef.current;
    if (!svg || !eyes || !window.matchMedia(FINE_POINTER).matches || prefersReducedMotion()) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    let visible = false;
    const tick = () => {
      frame = 0;
      x += (tx - x) * LERP;
      y += (ty - y) * LERP;
      eyes.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (!visible || (e.pointerType !== "mouse" && e.pointerType !== "pen")) return;
      // Where the eyes are on screen (read once per move, only while the
      // footer is in view).
      const m = svg.getScreenCTM();
      if (!m) return;
      const at = new DOMPoint(PEBBLE.x + EYE_X * PEBBLE.s, PEBBLE.y + EYE_Y * PEBBLE.s).matrixTransform(m);
      const dx = e.clientX - at.x;
      const dy = e.clientY - at.y;
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 240);
      tx = (dx / d) * 10 * reach;
      ty = (dy / d) * 8 * reach;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((en) => en.isIntersecting);
    });
    io.observe(svg);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg ref={svgRef} className="ivf-word" viewBox="35 -1100 2881 1112" aria-hidden="true" focusable="false">
      <g className="ivf-pebble" transform={`translate(${PEBBLE.x} ${PEBBLE.y}) scale(${PEBBLE.s})`}>
        <path d="M150 300 C 112 330, 100 372, 104 410" fill="none" stroke="#F9EBD7" strokeWidth="16" strokeLinecap="round" />
        <path
          d="M236 96 C 318 92, 368 176, 366 276 C 364 372, 312 432, 236 432 C 160 432, 112 374, 112 282 C 112 182, 160 100, 236 96 Z"
          fill="#F9EBD7"
        />
        <g ref={eyesRef}>
          <g className="ivf-blink">
            <circle cx="210" cy="214" r="15" fill="#0D0907" />
            <circle cx="274" cy="214" r="15" fill="#0D0907" />
          </g>
        </g>
        <g className="ivf-arm">
          <path d="M362 300 C 384 306, 396 296, 400 278" fill="none" stroke="#F9EBD7" strokeWidth="16" strokeLinecap="round" />
          <path d="M400 278 C 398 252, 420 248, 422 268 C 424 284, 414 296, 412 306" fill="none" stroke="#F9EBD7" strokeWidth="7" strokeLinecap="round" />
          <g transform="rotate(-22 430 360)">
            <path d="M404 316 L 456 316 L 456 404 L 430 424 L 404 404 Z" fill="#E34222" />
            <circle cx="430" cy="336" r="8" fill="#F9EBD7" />
          </g>
        </g>
      </g>
      <text x="0" y="0" fontSize="1000" letterSpacing="-40" className="ivf-word-text">
        Sellora
      </text>
    </svg>
  );
}
