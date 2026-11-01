// Hex copies of the colour tokens in src/app/globals.css, one set per
// build-time palette (NEXT_PUBLIC_PALETTE = clay | noir | ivory), for
// places that cannot read CSS variables: the generated Open Graph image,
// the smoke tests and the screenshot scripts. Keep in sync with the
// `html[data-palette]` blocks in globals.css.

export const PALETTES = ["clay", "noir", "ivory"] as const;
export type Palette = (typeof PALETTES)[number];

/** Validates a palette name; anything unknown or unset is clay. */
export function resolvePalette(value: string | undefined): Palette {
  return (PALETTES as readonly string[]).includes(value ?? "") ? (value as Palette) : "clay";
}

/** The palette this build was made with (Next inlines NEXT_PUBLIC_* at build time). */
export const PALETTE: Palette = "ivory";

type TokenSet = {
  paper: string; // the page ground
  plate: string; // light plate (on paper)
  charcoal: string; // dark plate
  ink: string; // text on paper
  ink2: string; // secondary text on paper (solid equivalent, OG image)
  muted: string;
  line: string;
  line2: string;
  vermilion: string; // the accent role: top rule, link underlines, markers; never body text
  night: string; // clay: hero, metrics and close ground; noir/ivory: the hero and cairn films' edge tone (their panels)
  nightInk: string; // text in the night world (noir/ivory: on the page ground)
  nightPlate: string; // the price plate (parcel film ground)
  clay: string; // gates film wall tone (backdrop only)
  clayFloor: string; // clay: gates floor tone and card ground; noir/ivory: the teardown card ground
  clayInk: string; // text on the floor tone
  cream: string; // studio ground (noir/ivory: the page ground)
  creamInk: string; // text on cream
  dominant: string; // palettes v2: the colour of the giant titles, cards and panels
  navPanel: string; // the mobile menu panel over the home hero
};

export const PALETTE_TOKENS: Record<Palette, TokenSet> = {
  // Direction B "light gallery" plus the Direction C worlds (today's look).
  clay: {
    paper: "#f6f4ef",
    plate: "#edeae3",
    charcoal: "#1f1f1e",
    ink: "#111110",
    ink2: "#2f2e2b",
    muted: "#6a665f",
    line: "rgba(17,17,16,0.12)",
    line2: "rgba(17,17,16,0.22)",
    vermilion: "#c2381c",
    night: "#161a1a",
    nightInk: "#f6f4ef",
    nightPlate: "#101616",
    clay: "#bb562d",
    clayFloor: "#d27346",
    clayInk: "#1e0b05",
    cream: "#e9e2d1",
    creamInk: "#111110",
    dominant: "#bb562d",
    navPanel: "#161a1a",
  },
  // Jet black ground, hot pink dominant, chartreuse accent (palettes v2:
  // all three in every section). night / nightPlate / clay are the films'
  // sampled edge tones (their panels); clayFloor is the teardown card.
  noir: {
    paper: "#0b0b0b",
    plate: "#151515",
    charcoal: "#151515",
    ink: "#f2f2f2",
    ink2: "#c8c8c8",
    muted: "#9a9a9a",
    line: "rgba(242,242,242,0.14)",
    line2: "rgba(242,242,242,0.26)",
    vermilion: "#d4ff3f",
    night: "#131313",
    nightInk: "#f2f2f2",
    nightPlate: "#0a0a0a",
    clay: "#fc33ab",
    clayFloor: "#ff2dab",
    clayInk: "#0b0b0b",
    cream: "#0b0b0b",
    creamInk: "#f2f2f2",
    dominant: "#ff2dab",
    navPanel: "#0b0b0b",
  },
  // Warm ivory ground, emerald dominant, vermilion accent (palettes v2).
  ivory: {
    paper: "#f9ebd7",
    plate: "#f1e1c9",
    charcoal: "#1a1410",
    ink: "#1a1410",
    ink2: "#423b34",
    muted: "#5e5248",
    line: "rgba(4,106,56,0.3)",
    line2: "rgba(4,106,56,0.55)",
    vermilion: "#e34222",
    night: "#056f3c",
    nightInk: "#1a1410",
    nightPlate: "#026132",
    clay: "#e14729",
    clayFloor: "#e34222",
    clayInk: "#0d0907",
    cream: "#f9ebd7",
    creamInk: "#1a1410",
    dominant: "#046a38",
    navPanel: "#f9ebd7",
  },
};

/** The active palette's tokens (the OG image uses these). */
export const TOKENS = PALETTE_TOKENS[PALETTE];
