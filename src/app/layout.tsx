import type { Metadata } from "next";
import { Archivo, EB_Garamond, Figtree, IBM_Plex_Mono, Inter, Inter_Tight } from "next/font/google";
import "./globals.css";
import { LateFonts } from "@/components/LateFonts";
import { JsonLd } from "@/lib/json-ld";
import { CONTACT_EMAIL, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { PALETTE } from "@/lib/tokens";

const TITLE = `${SITE_NAME} — AI and automation for e-commerce brands`;

// Display: Inter Tight 500, -0.03em, sentence case. The comp names Switzer
// (Fontshare) as the intended face; Inter Tight is its Google stand-in.
// Variable font, so the 400 nav and 500 display share one file.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
});

// Body: Inter 400 (variable). Inter Tight's own wider sibling, so body and
// display share proportions; closer to the comp than Instrument Sans.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
});

// Editorial counter-voice: EB Garamond 400 and italic 400 (ledes, quote).
const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

// Figures and labels: IBM Plex Mono 400 and 500.
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Direction C v2: the giant condensed titles. Archivo variable with the
// width axis (62-125), set at 62-70% wide, 800, uppercase. Only decorative,
// aria-hidden titles below the fold use it, so it is not preloaded, and CSS
// only applies it once the page has loaded (LateFonts), so it never competes
// with the hero poster for the LCP.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  preload: false,
});

// Ivory only: Figtree (variable, 300-900) is the one type voice of
// sections 2-7 and the footer (src/app/ivory-poster.css, "Type").
// Self-hosted by next/font. Not preloaded: nothing above the fold uses it,
// and only the ivory build puts its variable on <html>, so clay and noir
// never fetch it.
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_TAGLINE,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: TITLE,
    description: SITE_TAGLINE,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SITE_TAGLINE },
  icons:
    PALETTE === "ivory"
      ? { icon: "/brand/ivory/icon.svg", apple: "/brand/ivory/apple-touch-icon.png" }
      : { icon: "/brand/icon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-palette={PALETTE}
      className={`${interTight.variable} ${inter.variable} ${garamond.variable} ${plexMono.variable} ${archivo.variable}${PALETTE === "ivory" ? ` ${figtree.variable}` : ""}`}
    >
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-control focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
            email: CONTACT_EMAIL,
            description: SITE_TAGLINE,
            areaServed: ["US", "GB", "EU", "AU"],
          }}
        />
        {children}
        <LateFonts />
      </body>
    </html>
  );
}
