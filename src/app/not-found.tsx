import type { Metadata } from "next";
import Link from "next/link";
import { TagStop } from "@/components/ink/Parts";
import "./ink.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

// Site 404, in the home page's cream and type (ink.css).
export default function NotFound() {
  return (
    <div className="dm dm-c" id="top">
      <main id="main" className="c-sec c-cream c-pad c-404">
        <div className="dm-wrap">
          <h1 className="c-h2 c-left">
            This page is not here
            <TagStop />
          </h1>
          <p className="dm-lede">The address may be mistyped, or the page has moved.</p>
          <Link href="/" className="dm-btn">
            Back to the home page
          </Link>
        </div>
      </main>
    </div>
  );
}
