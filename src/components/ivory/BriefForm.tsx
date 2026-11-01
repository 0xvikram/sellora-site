"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import { BrandMark } from "@/components/BrandMark";
import { BOOKING_URL, CONTACT_EMAIL, REPLY_PROMISE } from "@/lib/site";

/*
 * Ivory contact: the brief, one question at a time, on the contact
 * section's floor (under its film). The pebble beside the questions hops
 * and swings its tag as each step lands; the steps show as small tags
 * (done, current, to come). Back and Next, Enter to go on (Cmd/Ctrl +
 * Enter in the note), every question a fieldset with its legend, and a
 * live line that reads out the step. Without JavaScript every question
 * shows at once as one form that posts to the inbox (mailto, text/plain).
 * Under reduced motion nothing moves. Styles: ivory-poster.css, "Brief".
 *
 * Transport: mailto until a form service is chosen. Send builds a
 * mailto: link to CONTACT_EMAIL (subject "Brief: <store>", the answers
 * in the body), opens it, and shows the thank-you.
 */

// PLACEHOLDER copy for every question, hint and button (the client rewrites it).
const LEAKS = [
  "Conversion",
  "Order value (AOV)",
  "Retention and repeat",
  "Ads and creative",
  "AI search visibility",
  "Operations and automation",
  "Not sure yet",
] as const;
const ORDERS = ["Under 500", "500–2k", "2k–10k", "10k+"] as const;

type Answers = { store: string; sell: string; leaks: string[]; orders: string; note: string; email: string };
const EMPTY: Answers = { store: "", sell: "", leaks: [], orders: "", note: "", email: "" };

const STEPS = [
  { key: "store", tag: "Store", legend: "What is your store’s address?" },
  { key: "sell", tag: "Products", legend: "What do you sell?" },
  { key: "leaks", tag: "Leaks", legend: "Where do you think it leaks?" },
  { key: "orders", tag: "Orders", legend: "Roughly how many orders a month?" },
  { key: "note", tag: "Notes", legend: "Anything else we should know?" },
  { key: "email", tag: "Email", legend: "Where should we reply?" },
] as const;

const looksLikeStore = (v: string) => /^\S+\.\S{2,}$/.test(v.trim().replace(/^https?:\/\//, ""));
const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

function problem(step: number, a: Answers): string | null {
  switch (STEPS[step].key) {
    case "store":
      return looksLikeStore(a.store) ? null : "Add your store’s address, like yourstore.com.";
    case "sell":
      return a.sell.trim() ? null : "A few words is plenty.";
    case "leaks":
      return a.leaks.length ? null : "Pick at least one (or “Not sure yet”).";
    case "orders":
      return a.orders ? null : "Pick the closest range.";
    case "email":
      return looksLikeEmail(a.email) ? null : "Add an email we can reply to.";
    default:
      return null;
  }
}

function mailto(a: Answers) {
  const store = a.store.trim();
  const body = [
    `Store: ${store}`,
    `Sells: ${a.sell.trim()}`,
    `Leaking: ${a.leaks.join(", ")}`,
    `Orders a month: ${a.orders}`,
    `Anything else: ${a.note.trim() || "-"}`,
    `Reply to: ${a.email.trim()}`,
  ].join("\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Brief: ${store}`)}&body=${encodeURIComponent(body)}`;
}

const noop = () => () => {};

const THANKS = `Thanks — ${REPLY_PROMISE.charAt(0).toLowerCase()}${REPLY_PROMISE.slice(1)}`;

export function BriefForm() {
  const uid = useId();
  // Hydrated: one question at a time (without JS, all of them).
  const js = useSyncExternalStore(noop, () => true, () => false);
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [moved, setMoved] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLDivElement>(null);

  // A new step: focus its first field (not on the first render).
  useEffect(() => {
    if (!moved) return;
    const field = form.current?.querySelector<HTMLElement>(`[data-step="${step}"] :is(input, textarea)`);
    field?.focus({ preventScroll: true });
  }, [step, moved]);

  useEffect(() => {
    if (done) thanks.current?.focus({ preventScroll: true });
  }, [done]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setA((prev) => ({ ...prev, [k]: v }));
    setError(null);
  };

  const last = STEPS.length - 1;
  const next = () => {
    const p = problem(step, a);
    if (p) {
      setError(p);
      form.current?.querySelector<HTMLElement>(`[data-step="${step}"] :is(input, textarea)`)?.focus({ preventScroll: true });
      return;
    }
    setError(null);
    if (step === last) {
      // Transport: mailto until a form service is chosen.
      const url = mailto(a);
      window.location.href = url;
      setDone(url);
      return;
    }
    setMoved(true);
    setStep(step + 1);
  };
  const back = () => {
    setError(null);
    setMoved(true);
    setStep(Math.max(0, step - 1));
  };

  const onKey = (e: KeyboardEvent<HTMLFormElement>) => {
    if (!js || e.key !== "Enter" || e.nativeEvent.isComposing) return;
    const t = e.target as HTMLElement;
    if (t.matches("button, a")) return;
    if (t.matches("textarea") && !(e.metaKey || e.ctrlKey)) return;
    e.preventDefault();
    next();
  };

  if (done) {
    return (
      <div className="ivq ivq-done" ref={thanks} tabIndex={-1} role="status" data-mailto={done} style={{ "--ivq-step": STEPS.length } as CSSProperties}>
        <BrandMark tone="ivory" className="ivq-mark" />
        <div>
          <p className="ivq-thanks">{THANKS}</p>
          <p className="ivq-sub">Your mail app opened with the brief. If it did not, write to {CONTACT_EMAIL}.</p>
          <a href={BOOKING_URL} className="ivq-book" data-magnet="">
            Book a call <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    );
  }

  const errId = `${uid}-err`;
  const fieldProps = (i: number) => ({
    "aria-invalid": js && error && i === step ? true : undefined,
    "aria-describedby": js && error && i === step ? errId : undefined,
  });

  return (
    <div className="ivq" data-js={js ? "" : undefined} style={{ "--ivq-step": step } as CSSProperties}>
      <div className="ivq-side">
        <h3 className="ivq-title" id={`${uid}-title`}>
          Send us a brief
        </h3>
        <p className="ivq-intro">Six short questions. We read the store before we reply.</p>
        <div className="ivq-pebble" aria-hidden="true">
          {/* key: the hop replays on every step. */}
          <span key={step} className="ivq-hop" data-moved={moved ? "" : undefined}>
            <BrandMark tone="ivory" className="ivq-mark" />
          </span>
        </div>
        <ol className="ivq-tags" aria-label="Steps">
          {STEPS.map((s, i) => (
            <li
              key={s.key}
              className="ivq-tag"
              data-state={!js ? undefined : i < step ? "done" : i === step ? "now" : "next"}
              aria-current={js && i === step ? "step" : undefined}
            >
              {s.tag}
            </li>
          ))}
        </ol>
      </div>

      <form
        ref={form}
        className="ivq-form"
        aria-labelledby={`${uid}-title`}
        // Without JS: the browser opens a mail with the answers.
        action={`mailto:${CONTACT_EMAIL}?subject=Brief`}
        method="post"
        encType="text/plain"
        noValidate={js}
        onKeyDown={onKey}
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <p className="sr-only" aria-live="polite">
          {js ? `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].legend}` : ""}
        </p>

        <fieldset className="ivq-step" data-step={0} data-now={step === 0 ? "" : undefined}>
          <legend className="ivq-q">
            <span className="ivq-n">1 / 6</span> {STEPS[0].legend}
          </legend>
          <input
            className="ivq-input"
            name="store"
            type="text"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            required
            pattern="\S+\.\S+"
            placeholder="yourstore.com"
            aria-label="Store address"
            value={a.store}
            onChange={(e) => set("store", e.target.value)}
            {...fieldProps(0)}
          />
        </fieldset>

        <fieldset className="ivq-step" data-step={1} data-now={step === 1 ? "" : undefined}>
          <legend className="ivq-q">
            <span className="ivq-n">2 / 6</span> {STEPS[1].legend}
          </legend>
          <input
            className="ivq-input"
            name="sells"
            type="text"
            required
            placeholder="Skincare, coffee, running shoes…"
            aria-label="What you sell"
            value={a.sell}
            onChange={(e) => set("sell", e.target.value)}
            {...fieldProps(1)}
          />
        </fieldset>

        <fieldset className="ivq-step" data-step={2} data-now={step === 2 ? "" : undefined} {...fieldProps(2)}>
          <legend className="ivq-q">
            <span className="ivq-n">3 / 6</span> {STEPS[2].legend} <span className="ivq-hint">Pick any.</span>
          </legend>
          <div className="ivq-chips">
            {LEAKS.map((l) => (
              <label key={l} className="ivq-chip">
                <input
                  type="checkbox"
                  name="leaking"
                  value={l}
                  checked={a.leaks.includes(l)}
                  onChange={(e) => set("leaks", e.target.checked ? [...a.leaks, l] : a.leaks.filter((x) => x !== l))}
                />
                <span>{l}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="ivq-step" data-step={3} data-now={step === 3 ? "" : undefined} {...fieldProps(3)}>
          <legend className="ivq-q">
            <span className="ivq-n">4 / 6</span> {STEPS[3].legend}
          </legend>
          <div className="ivq-chips">
            {ORDERS.map((o) => (
              <label key={o} className="ivq-chip">
                <input
                  type="radio"
                  name="orders"
                  value={o}
                  required
                  checked={a.orders === o}
                  onChange={() => set("orders", o)}
                />
                <span>{o}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="ivq-step" data-step={4} data-now={step === 4 ? "" : undefined}>
          <legend className="ivq-q">
            <span className="ivq-n">5 / 6</span> {STEPS[4].legend} <span className="ivq-hint">Optional.</span>
          </legend>
          <textarea
            className="ivq-input ivq-area"
            name="note"
            rows={3}
            placeholder="A launch date, a tool you use, what you have tried…"
            aria-label="Anything else"
            value={a.note}
            onChange={(e) => set("note", e.target.value)}
          />
        </fieldset>

        <fieldset className="ivq-step" data-step={5} data-now={step === 5 ? "" : undefined}>
          <legend className="ivq-q">
            <span className="ivq-n">6 / 6</span> {STEPS[5].legend}
          </legend>
          <input
            className="ivq-input"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@yourstore.com"
            aria-label="Your email"
            value={a.email}
            onChange={(e) => set("email", e.target.value)}
            {...fieldProps(5)}
          />
        </fieldset>

        {js && error ? (
          <p id={errId} className="ivq-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="ivq-nav">
          {js && step > 0 ? (
            <button type="button" className="ivq-back" onClick={back}>
              <span aria-hidden="true">←</span> Back
            </button>
          ) : null}
          <button type="submit" className="ivq-next" data-magnet="">
            {!js || step === last ? "Send brief" : "Next"} <span aria-hidden="true">→</span>
          </button>
          <a href={BOOKING_URL} className="ivq-book" data-magnet="">
            Book a call <span aria-hidden="true">→</span>
          </a>
        </div>
      </form>
    </div>
  );
}
