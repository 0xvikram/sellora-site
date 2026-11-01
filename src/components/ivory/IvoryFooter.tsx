import Link from "next/link";
import { BOOKING_URL, CONTACT_EMAIL, FOOTER_EXPLORE, FOOTER_TAGLINE, SITE_NAME, SOCIAL_LINKS } from "@/lib/site";
import { CopyEmail } from "../CopyEmail";
import { FallingLinks } from "./FallingLinks";
import { FooterMark } from "./FooterMark";
import { StudioClock } from "./StudioClock";
import { TopLink } from "./TopLink";

/**
 * The ivory footer, on the deep ink ground: three columns (Explore, Talk
 * to us with the email, Book a call and the live studio clock, Elsewhere),
 * the giant "Sellora" with its pebble, and the bottom row. Its links
 * ([data-fall]) drop onto the word when a mouse hovers them
 * (FallingLinks.tsx). Styles: ivory-poster.css, "Footer". `explore`
 * replaces the Explore links (the minimal demos point them at their own
 * sections).
 */
export function IvoryFooter({ explore = FOOTER_EXPLORE }: { explore?: readonly { label: string; href: string }[] }) {
  return (
    <div className="ivs-band ivf" data-cursor-tone="ink">
      <div className="wrap ivf-cols">
        <nav aria-labelledby="ivf-explore" className="ivf-col">
          <h3 id="ivf-explore" className="ivf-h">
            Explore
          </h3>
          <ul className="ivf-list">
            {explore.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="ivf-link" data-fall="">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ivf-col">
          <h3 className="ivf-h">Talk to us</h3>
          <div className="ivf-talk">
            <CopyEmail email={CONTACT_EMAIL} />
            <a href={BOOKING_URL} className="ivf-link ivf-book" data-magnet="" data-fall="">
              Book a call <span aria-hidden="true">→</span>
            </a>
            <StudioClock className="ivf-clock" />
          </div>
        </div>
        <nav aria-labelledby="ivf-elsewhere" className="ivf-col">
          <h3 id="ivf-elsewhere" className="ivf-h">
            Elsewhere
          </h3>
          <ul className="ivf-list">
            {SOCIAL_LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="ivf-link" data-fall="">
                  {l.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrap ivf-mark">
        <FooterMark />
      </div>
      <div className="wrap ivf-bottom">
        <p>
          © {new Date().getFullYear()} {SITE_NAME} · {FOOTER_TAGLINE}
        </p>
        <span className="ivf-bottom-end">
          <FallingLinks />
          <TopLink className="ivf-link ivf-top" />
        </span>
      </div>
    </div>
  );
}
