import { STUDIO_HOURS } from "./site";

/*
 * The footer's studio clock: the time in Delhi and whether the studio is
 * open (Mon-Fri 10:00-19:00, Asia/Kolkata, which is UTC+5:30 all year).
 * Closed, it names the next opening in the visitor's own time zone.
 */

const MINUTE = 60_000;

/** Delhi wall-clock fields for an instant (read through the UTC getters). */
function delhi(now: Date) {
  return new Date(now.getTime() + STUDIO_HOURS.utcOffsetMinutes * MINUTE);
}

export function studioOpen(now: Date) {
  const d = delhi(now);
  const mins = d.getUTCHours() * 60 + d.getUTCMinutes();
  return (STUDIO_HOURS.days as readonly number[]).includes(d.getUTCDay()) && mins >= STUDIO_HOURS.open * 60 && mins < STUDIO_HOURS.close * 60;
}

/** The next opening (10:00 Delhi on a working day) after `now`, as an instant. */
export function nextOpening(now: Date) {
  const d = delhi(now);
  for (let add = 0; add < 8; add++) {
    const day = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + add, STUDIO_HOURS.open, 0));
    const instant = new Date(day.getTime() - STUDIO_HOURS.utcOffsetMinutes * MINUTE);
    if ((STUDIO_HOURS.days as readonly number[]).includes(day.getUTCDay()) && instant > now) return instant;
  }
  return now;
}

const lower = (s: string) => s.replace(/\s?(AM|PM)/, (_, ap: string) => ` ${ap.toLowerCase()}`);

/**
 * "It's 4:12 pm in Delhi · we're online now", or, outside the hours,
 * "It's 9:40 pm in Delhi · we'll reply by Wed 10:00 am your time".
 * `timeZone` is the visitor's (default: the runtime's own).
 */
export function clockText(now: Date, timeZone?: string) {
  const time = lower(
    new Intl.DateTimeFormat("en-US", { timeZone: STUDIO_HOURS.timeZone, hour: "numeric", minute: "2-digit", hour12: true }).format(now),
  );
  const head = `It's ${time} in ${STUDIO_HOURS.city}`;
  if (studioOpen(now)) return `${head} · we're online now`;
  const when = lower(
    new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(nextOpening(now)),
  );
  return `${head} · we'll reply by ${when} your time`;
}

/** What the server (and no-JS) shows: no clock, no time zone guess. */
export const CLOCK_FALLBACK = "Studio hours: Mon–Fri, 10 am–7 pm in Delhi. We reply within one business day.";
