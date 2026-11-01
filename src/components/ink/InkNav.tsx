"use client";

import { useEffect, useRef, useState } from "react";
import { BOOKING_URL, CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import { NAV_LINKS, TagStop } from "./Parts";

/*
 * Demo C's header (src/app/demo/demo.css, "Ink nav"). Over the hero: a
 * plain full-width bar. Past the hero: a slim floating pill that hides
 * while scrolling down and comes back on any scroll up, in the colour of
 * the section under it (cream pill on cream, black on black). The link of
 * the section in view carries an orange dot. Phones: the wordmark and a
 * Menu button that opens a full-screen black panel (big links, Book a
 * call, the email); Escape, Close or a link closes it, focus stays in it
 * while open and the page under it does not scroll.
 */

const SECTIONS = NAV_LINKS.map((l) => l.href.slice(1));

export function InkNav() {
  const [pill, setPill] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [tone, setTone] = useState<"cream" | "ink">("cream");
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const hero = document.querySelector(".c-hero")?.getBoundingClientRect();
      const past = hero ? hero.bottom < 72 : y > window.innerHeight;
      setPill(past);
      if (!past || y < lastY - 2) setHidden(false);
      else if (y > lastY + 2) setHidden(true);
      lastY = y;
      // The ground under the pill's middle (32px down).
      const under = [...document.querySelectorAll<HTMLElement>(".dm-c .c-sec, .dm-c .ivf")].find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= 32 && r.bottom > 32;
      });
      setTone(under && (under.classList.contains("c-ink") || under.classList.contains("ivf")) ? "ink" : "cream");
      // The section whose top last passed 40% of the screen, if it is linked.
      let current: string | null = null;
      for (const el of document.querySelectorAll<HTMLElement>(".dm-c main > section[id]")) {
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = el.id;
      }
      setActive(current && SECTIONS.includes(current) ? current : null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The phone menu: lock the page, keep focus inside, Escape closes.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const panel = panelRef.current!;
    panel.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...panel.querySelectorAll<HTMLElement>("button, a")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const menu = menuRef.current;
    return () => {
      root.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      menu?.focus();
    };
  }, [open]);

  return (
    <>
      <header className="cn" data-pill={pill ? "" : undefined} data-hidden={hidden && !open ? "" : undefined} data-tone={pill ? tone : "cream"}>
        <div className="cn-bar">
          <a href="#top" className="cn-word">
            {SITE_NAME}
            <TagStop />
          </a>
          <nav aria-label="Main" className="cn-links">
            <ul>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} aria-current={active === l.href.slice(1) ? "location" : undefined}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href={BOOKING_URL} className="dm-btn dm-btn-sm cn-book">
            Book a call <span className="cn-arrow" aria-hidden="true">→</span>
          </a>
          <button ref={menuRef} type="button" className="cn-menu" aria-expanded={open} aria-controls="cn-panel" onClick={() => setOpen(true)}>
            Menu
          </button>
        </div>
      </header>

      <div
        id="cn-panel"
        ref={panelRef}
        className="cn-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        data-open={open ? "" : undefined}
      >
        <div className="cn-panel-top">
          <a href="#top" className="cn-word" onClick={() => setOpen(false)}>
            {SITE_NAME}
            <TagStop />
          </a>
          <button type="button" className="cn-menu" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <ul className="cn-big">
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
              <a href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="cn-panel-end">
          <a href={BOOKING_URL} className="dm-btn" onClick={() => setOpen(false)}>
            Book a call <span className="cn-arrow" aria-hidden="true">→</span>
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="dm-link">
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </>
  );
}
