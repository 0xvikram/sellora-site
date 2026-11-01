import type { NextConfig } from "next";

// One palette per build (NEXT_PUBLIC_PALETTE, inlined at build time), so
// each palette builds into its own output dir: NEXT_DIST_DIR=.next-noir.
// `next start` reads the same variable to serve that build. Default .next.
// STATIC_EXPORT=1 writes a static site to out/ for Cloudflare Pages.
const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  ...(process.env.STATIC_EXPORT ? { output: "export" as const } : {}),
};

export default nextConfig;
