import { FAQS } from "@/lib/site";

/*
 * Pieces of the home page (src/app/page.tsx). Three colours only:
 * cream #F4E0C6, ink #0D0907, orange #E34222 (src/app/ink.css).
 */

export const NAV_LINKS = [
  { label: "Work", href: "#d-work" },
  { label: "Services", href: "#d-services" },
  { label: "Studio", href: "#d-studio" },
  { label: "FAQ", href: "#d-faq" },
];

/** The full stop as the pebble's orange price tag (screen readers get "."). */
export function TagStop() {
  return (
    <span className="dm-tag">
      <span className="sr-only">.</span>
      <svg aria-hidden="true" focusable="false" viewBox="0 0 52 140">
        <path d="M26 2 C 20 10, 32 18, 26 32" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <path d="M2 32 L50 32 L50 116 L26 138 L2 116 Z" fill="#E34222" />
        <circle cx="26" cy="46" r="6" fill="var(--dm-ground)" />
      </svg>
    </span>
  );
}

export function DemoFaq() {
  return (
    <div className="dm-faq">
      {FAQS.map((f) => (
        <details key={f.q}>
          <summary>
            {f.q}
            <span aria-hidden="true" className="dm-faq-mark" />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
