/**
 * The Pebblon pebble (ivory brand): a pebble with dot eyes holding a
 * vermilion price tag. Inline so the nav and footer need no request.
 * Decorative: the wordmark beside it carries the name.
 */
/** The pebble's parts, in its 512-unit box (shared with the cursor). */
export const BRAND_PATHS = {
  leftArm: "M150 300 C 112 330, 100 372, 104 410",
  body: "M236 96 C 318 92, 368 176, 366 276 C 364 372, 312 432, 236 432 C 160 432, 112 374, 112 282 C 112 182, 160 100, 236 96 Z",
  rightArm: "M362 300 C 384 306, 396 296, 400 278",
  string: "M400 278 C 398 252, 420 248, 422 268 C 424 284, 414 296, 412 306",
  tag: "M404 316 L 456 316 L 456 404 L 430 424 L 404 404 Z",
} as const;

export function BrandMark({ tone = "emerald", className }: { tone?: "emerald" | "ivory"; className?: string }) {
  const body = tone === "emerald" ? "#046A38" : "#F9EBD7";
  const line = tone === "emerald" ? "#0D0907" : "#F9EBD7";
  const eye = tone === "emerald" ? "#0D0907" : "#046A38";
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" focusable="false" className={className}>
      {/* Named parts (the cursor animates the same parts: IvoryCursor.tsx). */}
      <g data-part="left-arm">
        <path d={BRAND_PATHS.leftArm} fill="none" stroke={line} strokeWidth="16" strokeLinecap="round" />
      </g>
      <g data-part="body">
        <path d={BRAND_PATHS.body} fill={body} />
      </g>
      <g data-part="eyes">
        <circle cx="210" cy="214" r="15" fill={eye} />
        <circle cx="274" cy="214" r="15" fill={eye} />
      </g>
      <g data-part="right-arm">
        <path d={BRAND_PATHS.rightArm} fill="none" stroke={line} strokeWidth="16" strokeLinecap="round" />
      </g>
      <g data-part="string">
        <path d={BRAND_PATHS.string} fill="none" stroke={line} strokeWidth="7" strokeLinecap="round" />
      </g>
      <g data-part="tag" transform="rotate(-22 430 360)">
        <path d={BRAND_PATHS.tag} fill="#E34222" />
        <circle cx="430" cy="336" r="8" fill="#F9EBD7" />
      </g>
    </svg>
  );
}
