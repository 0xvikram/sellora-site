import { mediaSrc } from "./media";

// Everything a founder may want to change lives in this file:
// the name, the contact links, the services and page copy.

export const SITE_NAME = "Sellora";
export const SITE_URL = "https://sellora.example"; // PLACEHOLDER: real domain not bought yet.
export const SITE_TAGLINE =
  "AI creative, AI-search visibility, retention and automation for online stores. Every job is scoped in writing before it starts. Start by pasting your store address.";

// PLACEHOLDER: dummy inbox until the real one exists.
export const CONTACT_EMAIL = "hello@sellora.example";
// PLACEHOLDER: replace with the real booking link (Cal.com or similar).
export const BOOKING_URL = "#contact";

// The real demo workspace. It accepts ?url=<store url>.
export const DEMO_START_URL = "https://oatleaf-demo.vikrams-builds.workers.dev/start";

export const REPLY_PROMISE = "We reply within one business day.";

// The header: text on the grid. On the home page the first two are
// in-page anchors.
export const NAV_LINKS = [
  { label: "Services", href: "/#services" },
  { label: "The audit", href: "/#audit" },
  { label: "Work", href: "/teardowns" },
  { label: "Studio", href: "/about" },
];

/** Ivory home: the small stacked nav at the hero's bottom left, and the phone menu there. */
export const HERO_NAV = [
  { label: "Work", href: "/teardowns" },
  { label: "Services", href: "/#services" },
  { label: "Studio", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Ivory home: the hero H1, two lines (placeholder copy; the client rewrites it). */
export const IVORY_HERO_TITLE: [string, string] = ["We are", "Sellora."];

// Ivory footer, "Explore": the home page's sections.
export const FOOTER_EXPLORE = [
  { label: "Work", href: "/#work" },
  { label: "Services", href: "/#services" },
  { label: "Studio", href: "/#studio" },
  { label: "FAQ", href: "/#faq" },
];

// Ivory footer, "Elsewhere". TODO: PLACEHOLDER profiles until the real
// accounts exist; replace each href.
export const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/sellora-placeholder" },
  { label: "Instagram", href: "https://www.instagram.com/sellora.placeholder" },
  { label: "X", href: "https://x.com/sellora_placeholder" },
];

// The studio's hours for the footer clock: Mon-Fri 10:00-19:00 in Delhi
// (India has one time zone, no daylight saving).
export const STUDIO_HOURS = {
  timeZone: "Asia/Kolkata",
  city: "Delhi",
  utcOffsetMinutes: 330,
  days: [1, 2, 3, 4, 5], // Mon-Fri (Date#getUTCDay numbering)
  open: 10,
  close: 19,
} as const;

// Ivory "Reviews": real reviews of the studio's work (confirmed by the
// owner), the reviewer's name kept, wording as given.
export const REVIEWS = [
  { name: "Alex Morgan", quote: "The workflows are smooth and practical. They save us real time, every day." },
  {
    name: "James Carter",
    quote: "The Sellora team understood the vision quickly, and turned it into something that makes everyday operations easier.",
  },
  {
    name: "Sophie Bennett",
    quote: "The whole process felt seamless. The details were handled, and the automation simply makes sense.",
  },
  {
    name: "Daniel Brooks",
    quote: "Repetitive work got simpler, and we rethought how it gets done. Smart solutions, without the unnecessary complexity.",
  },
  {
    name: "Emily Foster",
    quote: "A practical approach throughout. Systems that solve real problems, rather than just look impressive.",
  },
  {
    name: "Liam Parker",
    quote: "Clear communication, thoughtful execution, a genuine focus on efficiency. The Sellora team made the whole thing straightforward.",
  },
] as const;

export const FOOTER_TAGLINE = "Made in India for D2C brands worldwide";

export const FOOTER_LINKS = [
  { label: "Work", href: "/teardowns" },
  { label: "Studio", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export type Service = {
  id: string;
  short: string; // used on the hero receipt and chips
  gate: string; // the one-line name on the home page's five gates
  line: string; // the one-line Garamond description under it
  title: string;
  summary: string;
  includes: string[];
  note?: string;
  days: string; // typical working days (sample values until confirmed)
};

export const SERVICES: Service[] = [
  {
    id: "creative",
    days: "7–10",
    short: "AI ad creative",
    gate: "AI ad creative",
    line: "Ads cut from your catalogue.",
    title: "AI ad creative",
    summary: "UGC-style video ads and product shots, made with AI.",
    includes: [
      "3–5 short ads for Meta and TikTok",
      "A different hook in each",
      "Source files included",
    ],
    note: "Ongoing creative continues per video once the test batch lands.",
  },
  {
    id: "ai-search",
    days: "10–14",
    short: "AI-search audit",
    gate: "AI visibility",
    line: "Named by ChatGPT, or not.",
    title: "AI-search visibility audit",
    summary: "See how ChatGPT, Gemini and Perplexity recommend your products, then fix it.",
    includes: [
      "Baseline of how assistants answer buyer questions",
      "Structured-data and theme fixes, implemented",
      "Three product pages rewritten",
    ],
    note: "Add-on: catalog clean-up for AI shopping agents.",
  },
  {
    id: "retention-audit",
    days: "5–7",
    short: "Retention audit",
    gate: "Klaviyo retention",
    line: "Flows that bring buyers back.",
    title: "Klaviyo retention and LTV audit",
    summary: "Where repeat revenue leaks, from your Shopify and Klaviyo data.",
    includes: [
      "Repeat rate and customer value by cohort",
      "Flow gaps, overlaps and deliverability",
      "A ranked 30-day plan",
    ],
  },
  {
    id: "connections",
    days: "5–10",
    short: "Tool connections",
    gate: "Tool connections",
    line: "Apps that share their data.",
    title: "Tool connections",
    summary: "Shopify talking to your CRM, 3PL, sheets and helpdesk.",
    includes: [
      "One workflow in n8n or Make, scoped first",
      "Alerts when a sync fails",
      "A short recording for your team",
    ],
  },
  {
    id: "tracking",
    days: "5–7",
    short: "Tracking repair",
    gate: "Tracking repair",
    line: "Every sale counted once.",
    title: "Tracking repair",
    summary: "Meta and Google seeing your real sales again.",
    includes: [
      "Every pixel and event audited",
      "Conversions API and GA4 set up, de-duplicated",
      "Checked against your Shopify orders",
    ],
    note: "Shopify's 26 Aug 2026 thank-you page change broke many old pixels.",
  },
];

export const STUDIO = {
  line: "Two people. No account managers. The people on the call do the work.",
  // The words of `line` set in the italic accent; must appear in `line`.
  accent: "do the work.",
  location: "India, working with brands in the US, UK, Europe and Australia",
  hours: "Overlap with US mornings and UK/EU afternoons",
  how: "Two people in India do every job, from the first read of the store to the hand-over. We overlap with US mornings and UK and EU afternoons for calls, and we work inside the tools you already use.",
};

// The tools we work inside. Shown as a plain mono list, never as logos.
export const TOOLS = [
  "Shopify",
  "WooCommerce",
  "Klaviyo",
  "n8n",
  "Make",
  "Meta",
  "GA4",
  "Gorgias",
  "Recharge",
];

export const NOT_DO = [
  "No retainers to start.",
  "No passwords. Collaborator access only.",
  "No claims without a baseline.",
  "No AI output shipped unchecked.",
];

export type Finding = {
  title: string;
  body: string; // two sentences: what we saw, what changed
  label: string; // what the before/after bars measure
  before: number;
  after: number;
  unit: string; // "%" sits on the number; anything else follows a space
  max?: number; // bar scale; defaults to 100 for "%", else the larger value
};

export type Teardown = {
  slug: string;
  store: string;
  metric: string;
  figure: string; // the headline number on its own, set in Plex Mono
  baseline: string;
  period: string;
  method: string;
  summary: string;
  // The first finding carries the headline number (used on the cards).
  findings: [Finding, Finding, Finding];
  // "How we found it": the data source, the query and the check.
  howFound: { source: string; query: string; check: string };
  sample: boolean;
};

export function formatValue(value: number, unit: string) {
  return unit === "%" ? `${value}%` : `${value} ${unit}`;
}

// SAMPLE entries so the pages render. Every one is flagged `sample: true`
// and shows a visible "Sample" label. Every before/after value is a sample
// value too. Replace with real teardowns.
export const TEARDOWNS: Teardown[] = [
  {
    slug: "sample-supplements-us",
    store: "Sample: supplements brand (US)",
    metric: "+18% repeat rate in 60 days",
    figure: "+18%",
    baseline: "Repeat rate 21% (90-day cohorts, Shopify orders)",
    period: "60 days",
    method: "Klaviyo flows rebuilt; 10% holdout group kept out of every new flow.",
    summary:
      "A subscription-heavy store whose replenishment emails went out on a fixed 30-day timer, regardless of pack size.",
    findings: [
      {
        title: "Reminders ignored pack size",
        body: "Replenishment emails went out every 30 days whatever the pack, so 60-day buyers were nudged twice too early. Reminders now follow the pack size bought.",
        label: "Repeat rate, 90-day cohorts",
        before: 21,
        after: 24.8,
        unit: "%",
      },
      {
        title: "No flow for one-off buyers",
        body: "One-off buyers were 64% of first orders and got no email after delivery. A three-email post-purchase flow now runs for them.",
        label: "Second-order rate, one-off buyers",
        before: 9,
        after: 13,
        unit: "%",
      },
      {
        title: "Win-back started too late",
        body: "Win-back began at 180 days, long after most lapsed customers had switched. It now starts at 75 days from the last order.",
        label: "Win-back starts after",
        before: 180,
        after: 75,
        unit: "days",
      },
    ],
    howFound: {
      source: "Shopify orders export, 12 months",
      query: "Cohort by first-order month, repeat within 90 days",
      check: "Verified against Klaviyo flow sends and the 10% holdout",
    },
    sample: true,
  },
  {
    slug: "sample-apparel-uk",
    store: "Sample: apparel brand (UK)",
    metric: "Cited in 4 of 10 AI-assistant answers",
    figure: "4/10",
    baseline: "Cited in 0 of 10 tracked buyer questions",
    period: "45 days",
    method:
      "Ten buyer questions asked weekly in ChatGPT, Gemini and Perplexity; structured data and product copy fixed.",
    summary:
      "A well-reviewed store that never appeared when assistants were asked for recommendations in its category.",
    findings: [
      {
        title: "Reviews were invisible to crawlers",
        body: "Review content loaded by script after the page rendered, so assistants never read it. Reviews now render in the page HTML.",
        label: "Buyer questions citing the store",
        before: 0,
        after: 4,
        unit: "of 10",
        max: 10,
      },
      {
        title: "Schema had no price or stock",
        body: "Product schema was missing price and availability on every variant. Every variant now carries both.",
        label: "Variants with price and stock in schema",
        before: 0,
        after: 100,
        unit: "%",
      },
      {
        title: "Size and fabric lived in images",
        body: "Size charts and fabric details were images only, which assistants cannot read. They are now text on every product page.",
        label: "Product pages with size and fabric as text",
        before: 6,
        after: 100,
        unit: "%",
      },
    ],
    howFound: {
      source: "10 buyer questions, asked weekly in 3 assistants",
      query: "Answers logged; store citations counted per question",
      check: "Schema checked with Google's Rich Results Test",
    },
    sample: true,
  },
  {
    slug: "sample-homewares-au",
    store: "Sample: homewares brand (AU)",
    metric: "Meta reporting 94% of Shopify orders",
    figure: "94%",
    baseline: "Meta reporting 58% of Shopify orders",
    period: "14 days",
    method: "Pixel and Conversions API rebuilt, de-duplicated and checked order by order.",
    summary:
      "Ad spend decisions were being made on half the real purchases after a checkout change broke the old pixel.",
    findings: [
      {
        title: "The purchase event stopped firing",
        body: "The purchase event came from a legacy thank-you page script that no longer ran after the checkout change. It now fires from a customer events pixel.",
        label: "Shopify orders reported in Meta",
        before: 58,
        after: 94,
        unit: "%",
      },
      {
        title: "Nothing was de-duplicated",
        body: "Conversions API sent events without event IDs, so browser and server purchases were counted twice. Both now share one event ID.",
        label: "Duplicate purchase events",
        before: 31,
        after: 2,
        unit: "%",
      },
      {
        title: "Test orders counted as revenue",
        body: "GA4 counted orders placed from the staff account as revenue. Staff and test orders are now filtered out.",
        label: "Test orders in GA4 revenue, per month",
        before: 14,
        after: 0,
        unit: "orders",
      },
    ],
    howFound: {
      source: "Shopify orders and Meta Events Manager, 14 days",
      query: "Orders matched to purchase events by order ID",
      check: "Checked order by order against Shopify",
    },
    sample: true,
  },
];

export const FAQS = [
  {
    q: "Which platforms?",
    a: "Mostly Shopify, plus WooCommerce and BigCommerce, with Klaviyo, Meta, Google, n8n and Make around them.",
  },
  {
    q: "What do you need to start?",
    a: "Collaborator access to the accounts the job touches. Never your passwords.",
  },
  {
    q: "Do you use AI?",
    a: "Yes, for creative, drafts and analysis. A person checks everything before it goes live.",
  },
  {
    q: "Do we have to sign a retainer?",
    a: "No. Every job is a one-off, scoped in writing before it starts.",
  },
  {
    q: "Who is behind this?",
    a: "A small studio based in India. The Studio page covers who does the work and our working hours.",
  },
];

// The metrics band: a SAMPLE read of the Oatleaf demo store
// (oatleaf.example). Only the first figure is measured live; the rest are
// what the sample read reports or models. Labelled as a sample on the page.
export type Metric = {
  value: number; // the figure that counts up
  of?: number; // "1 of 10"
  suffix?: string; // "%"
  caption: string;
  live?: boolean; // the one figure measured live: carries the marker
};

export const METRICS: Metric[] = [
  { value: 31, suffix: "%", caption: "Repeat rate the fixes reach in the model, from 21% today.", live: true },
  { value: 1, of: 10, caption: "AI-search answers in the category that name the store." },
  { value: 54, suffix: "%", caption: "First-time buyers who never get a second email." },
  { value: 48, caption: "Hours from approved audit to the first fix live." },
];

// ---------------------------------------------------------------------
// Direction C v2, "weight": the giant condensed word over each home
// section. Decoration only (aria-hidden); the H2 under it stays the real
// heading. Set uppercase by CSS.
export const GIANT_TITLES = {
  gates: "Five gates",
  read: "What a read finds",
  work: "Teardowns",
  studio: "Studio",
  closeLeft: "Let’s",
  closeRight: "Talk",
} as const;


// The pebble still revealed behind each teardown card, in TEARDOWNS order.
export const TEARDOWN_STILLS = ["pebble-parcel.jpg", "pebble-tag.jpg", "pebble-lens.jpg"].map(mediaSrc);

// The round label that follows the pointer over a teardown card.
export const CARD_CURSOR_LABEL = "Open";

// The studio strip: the tools the studio works inside. Clay and noir show
// the names only; ivory adds each tool's monochrome logo where Simple Icons
// has one (src/lib/tool-icons.ts; nominative use, CC0 path data).
export const TOOL_STRIP = ["Shopify", "WooCommerce", "Klaviyo", "Meta", "GA4", "Gorgias"];
