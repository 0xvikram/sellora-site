import { Film } from "@/components/ink/Film";
import { InkNav } from "@/components/ink/InkNav";
import { NAV_LINKS, DemoFaq, TagStop } from "@/components/ink/Parts";
import { InkMotion, ReviewsRotator, Words } from "@/components/ink/InkMotion";
import { BriefForm } from "@/components/ivory/BriefForm";
import { IvoryFooter } from "@/components/ivory/IvoryFooter";
import { JsonLd } from "@/lib/json-ld";
import { BOOKING_URL, CONTACT_EMAIL, FAQS, METRICS, REVIEWS, SERVICES, TEARDOWNS } from "@/lib/site";
import "./ink.css";

/*
 * The home page, "Ink": full-bleed sections take turns, cream then black. The
 * films sit on their own ground (cream scenes on cream, the desk and the
 * cube tower on black). The hero splits its title round the table, as on
 * the live site; below it the films take turns right and left, each
 * heading on the empty floor beside its scene. Orange only on the tag
 * and the buttons. Every section heading is one size. Motion is on words
 * only, never the films: the hero's title rises on load (desktop), and
 * headings, figures and cards come in as they scroll into view
 * (InkMotion.tsx; ink.css, "Ink motion"). The footer is the site's own
 * (IvoryFooter), in the demo's cream (ink.css, "Ink footer").
 */

// The team, not a headcount.
const LEDE = "A team of professional developers fixing what leaks in online stores.";
const STUDIO_LINE =
  "We're a team of developers who've spent years inside online stores. The people on your call do the work: every job scoped in writing, built in the tools you already use.";

/**
 * A section's film with its heading on the floor beside the scene. The
 * film slides toward `side`; `subject` is where the scene then spans
 * across the section (0-100), so the heading takes the floor on the
 * other side. Phones: heading, then the 6:5 still.
 */
function Scene({
  id,
  title,
  film,
  alt,
  side,
  subject,
  shift = 22,
  tag = false,
  once = false,
}: {
  id: string;
  title: string;
  film: string;
  alt: string;
  side: "left" | "right";
  subject: [number, number];
  /** How far the film slides toward `side`, in % of its width (wide scenes slide less). */
  shift?: number;
  /** End the heading with the price-tag full stop. */
  tag?: boolean;
  /** The film plays once and stops on its finished state (see Film). */
  once?: boolean;
}) {
  return (
    <div
      className="c-scene"
      data-side={side}
      style={{ "--sl": subject[0], "--sr": subject[1], "--shift": `${shift}%` } as React.CSSProperties}
    >
      <h2 id={`${id}-title`} className="c-h2" data-rv="words">
        <Words text={title} />
        {tag ? <TagStop /> : null}
      </h2>
      <Film name={film} alt={alt} once={once} />
    </div>
  );
}

export default function Home() {
  return (
    <div className="dm dm-c" id="top">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />
      <InkNav />
      <main id="main">
        <section aria-labelledby="hero-title" className="c-sec c-cream c-hero">
          <div className="c-stage">
            <h1 id="hero-title" className="c-h1">
              {/* The space sits outside the rising box: inside an inline-block it would collapse. */}
              <span className="c-l">
                <span className="c-in">We are</span>{" "}
              </span>
              <span className="c-r">
                <span className="c-in">
                  Pebblon
                  <TagStop />
                </span>
              </span>
            </h1>
            <Film
              name="table"
              priority
              alt="Seen from above: three clay pebble characters work a round black control table; one turns an orange dial, one pulls a lever that drops a parcel into a chute, one stacks parcels."
            />
            {/* The CTA: inside the first screen at every size. */}
            <div className="c-under">
              <p className="dm-lede">{LEDE}</p>
              <a href={BOOKING_URL} className="dm-btn">
                Book a call
              </a>
            </div>
          </div>
        </section>

        <section id="d-read" aria-labelledby="read-title" className="c-sec c-ink">
          <Scene id="read" title="First, we read the store." film="desk" side="right" subject={[59, 86]} alt="Seen from above, on black: a pebble writes at a small orange desk under a cream lamp." />
          <ul className="dm-wrap c-figs" data-rv="stagger">
            {METRICS.map((m) => (
              <li key={m.caption}>
                <b>
                  <span data-count={m.value}>{m.value}</span>
                  {m.of ? <small>/{m.of}</small> : m.suffix}
                </b>
                <span>{m.caption}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="d-work" aria-labelledby="work-title" className="c-sec c-cream">
          <Scene id="work" title="Then we fix it." film="grid" once side="left" subject={[9, 54]} alt="Seen from above: pebbles slide orange blocks into a grid of black tiles." />
          <ol className="dm-wrap c-cards" data-rv="stagger">
            {TEARDOWNS.map((t) => (
              <li key={t.slug}>
                <div>
                  <b>{t.figure}</b>
                  <span>{t.metric}</span>
                  <em>{t.store}</em>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="d-studio" aria-labelledby="studio-title" className="c-sec c-ink">
          <Scene id="studio" title="Professionals, start to finish." film="tower" once side="right" subject={[52, 92]} alt="Seen from above, on black: pebbles stack orange cubes into a small tower." />
          <p className="dm-wrap c-line" data-rv="up">
            {STUDIO_LINE}
          </p>
        </section>

        <section id="d-services" aria-labelledby="services-title" className="c-sec c-cream">
          <Scene id="services" title="What we fix" film="tools" once side="left" subject={[10, 57]} alt="Seen from above: pebbles lift an orange magnifier, brush and wrench out of a black toolbox." />
          <ol className="dm-wrap c-svc" data-rv="stagger">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <b>{s.gate}</b>
                <span>{s.line}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="d-reviews" aria-labelledby="reviews-title" className="c-sec c-ink c-pad">
          <Scene id="reviews" title="Kind words" film="mail-ink" side="right" shift={14} subject={[42, 85]} alt="Seen from above, on black: two pebbles post orange heart notes through the slot on top of a black post box." />
          <div className="dm-wrap" data-rv="up">
            <ReviewsRotator reviews={REVIEWS} />
          </div>
        </section>

        <section id="d-faq" aria-labelledby="faq-title" className="c-sec c-cream c-pad">
          <div className="dm-wrap">
            <h2 id="faq-title" className="c-h2 c-left" data-rv="words">
              <Words text="Questions" />
            </h2>
            <div data-rv="stagger">
              <DemoFaq />
            </div>
          </div>
        </section>

        <section id="d-contact" aria-labelledby="contact-title" className="c-sec c-ink c-pad c-close">
          <Scene id="contact" title="Say hello" tag film="phone-ink" side="left" shift={14} subject={[4, 68]} alt="Seen from above, on black: one pebble chats on a black rotary phone with an orange coiled cord while another waves." />
          {/* The site's own brief (BriefForm), in the Ink colours (ink.css, "Ink brief"). */}
          <div className="dm-wrap c-brief" data-rv="up">
            <BriefForm />
          </div>
          <div className="dm-wrap c-alt">
            <span>Rather talk it through?</span>
            <a href={BOOKING_URL} className="dm-btn">
              Book a call
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="dm-link">
              {CONTACT_EMAIL}
            </a>
          </div>
        </section>
      </main>
      <IvoryFooter explore={NAV_LINKS} />
      <InkMotion />
    </div>
  );
}
