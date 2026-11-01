import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import { PALETTE, TOKENS } from "@/lib/tokens";

// Rendered once at build time (also required by the static export).
export const dynamic = "force-static";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Static TTF cuts (OFL) from Google Fonts: Inter Tight 500, EB Garamond
// 400, IBM Plex Mono 400. TTF because the image renderer cannot read the
// woff2 files next/font serves to the page. Rendered once at build time.
const FONT_DIR = join(process.cwd(), "src/app/og-fonts");

export default async function OpengraphImage() {
  const [display, serif, mono] = await Promise.all([
    readFile(join(FONT_DIR, "InterTight-Medium.ttf")),
    readFile(join(FONT_DIR, "EBGaramond-Regular.ttf")),
    readFile(join(FONT_DIR, "IBMPlexMono-Regular.ttf")),
  ]);

  if (PALETTE === "ivory") {
    // Ivory: the pebble mark over the wordmark on the ivory ground.
    const mark = await readFile(join(process.cwd(), "public/brand/ivory/mark.svg"));
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#F9EBD7",
            color: "#0D0907",
            fontFamily: "Inter Tight",
          }}
        >
          <img src={`data:image/svg+xml;base64,${mark.toString("base64")}`} width={260} height={260} alt="" />
          <div style={{ marginTop: 8, fontSize: 96, letterSpacing: -4 }}>{SITE_NAME}</div>
          <div style={{ marginTop: 16, fontSize: 30, color: "#046A38" }}>{SITE_TAGLINE}</div>
        </div>
      ),
      { ...size, fonts: [{ name: "Inter Tight", data: display, weight: 500, style: "normal" }] },
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: TOKENS.paper,
          color: TOKENS.ink,
          fontFamily: "Inter Tight",
        }}
      >
        <div style={{ height: 8, background: TOKENS.vermilion }} />
        <div style={{ display: "flex", flex: 1, padding: "52px 72px 64px" }}>
          <div style={{ display: "flex", flexDirection: "column", width: 300 }}>
            <div style={{ fontSize: 30, letterSpacing: -0.9 }}>{SITE_NAME}</div>
            <div
              style={{
                marginTop: 30,
                fontFamily: "Plex Mono",
                fontSize: 16,
                lineHeight: 1.6,
                color: TOKENS.muted,
                width: 240,
              }}
            >
              Audit · reads any Shopify or WooCommerce store
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingTop: 72 }}>
            <div style={{ fontSize: 66, lineHeight: 1, letterSpacing: -2 }}>
              We find where your store loses orders, and fix it.
            </div>
            <div
              style={{
                marginTop: 34,
                fontFamily: "EB Garamond",
                fontSize: 30,
                lineHeight: 1.3,
                color: TOKENS.ink2,
              }}
            >
              Every job scoped in writing. Start with your store address.
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter Tight", data: display, weight: 500, style: "normal" },
        { name: "EB Garamond", data: serif, weight: 400, style: "normal" },
        { name: "Plex Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
