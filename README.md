# Sellora

The Sellora site: one page, "Ink". Full-bleed sections take turns cream
and black, each with a short top-down film of the pebble characters, in
three colours only: cream `#F4E0C6`, ink `#0D0907`, orange `#E34222`.

- Page: `src/app/page.tsx`, styles in `src/app/ink.css`
- Pieces: `src/components/ink` (nav, films, motion, reviews) and the brief
  form and footer in `src/components/ivory`
- Copy (services, FAQs, reviews, contact details): `src/lib/site.ts`
- Films and stills: `public/media` (`<name>.mp4`, `.webm`, `-poster.jpg`,
  and `-phone.jpg`, the 6:5 still phones get instead of the video)

## Run

```
npm install
npm run build && npm start      # http://localhost:3000
npm test                        # Playwright, against the built site
```

## Deploy (Cloudflare Workers, static)

```
STATIC_EXPORT=1 NEXT_DIST_DIR=.next-export npm run build
npx wrangler deploy --assets=.next-export --name sellora --compatibility-date 2026-10-23
```

Still placeholders in `src/lib/site.ts`: the domain (`SITE_URL`), the
inbox, the booking link and the social links.
