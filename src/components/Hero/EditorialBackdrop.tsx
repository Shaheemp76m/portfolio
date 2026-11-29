import type { RefObject } from 'react';

export interface EditorialBackdropProps {
  backdropRef: RefObject<HTMLDivElement | null>;
  lineTopRef: RefObject<HTMLDivElement | null>;
  lineBottomRef: RefObject<HTMLDivElement | null>;
  aboutTeaserRef: RefObject<HTMLDivElement | null>;
}

/**
 * Warm Ivory (#F4EFDF) editorial environment revealed behind the scaled grayscale hero photograph,
 * pairing oversized Deep Indigo (#2C2A63) serif and Charcoal (#242326) sans typography.
 */
export function EditorialBackdrop({
  backdropRef,
  lineTopRef,
  lineBottomRef,
  aboutTeaserRef,
}: EditorialBackdropProps) {
  return (
    <div ref={backdropRef} className="hero-editorial-backdrop" aria-hidden="true">
      {/* Subtle Warm Stone architectural contour texture */}
      <svg
        className="hero-editorial-contours"
        viewBox="0 0 1200 1600"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M -120,260 C 220,140 460,420 820,280 C 1060,185 1190,340 1320,240"
          stroke="#AAA497"
          strokeWidth="1.2"
        />
        <path
          d="M 120,-40 C 190,310 510,410 470,740 C 430,1060 880,1040 820,1440"
          stroke="#AAA497"
          strokeWidth="1.2"
        />
        <ellipse
          cx="690"
          cy="1180"
          rx="210"
          ry="340"
          transform="rotate(-14 690 1180)"
          stroke="#AAA497"
          strokeWidth="1.2"
        />
      </svg>

      {/* Two oversized horizontally moving editorial lines behind the photograph */}
      <div className="hero-editorial-marquee-stage">
        <div ref={lineTopRef} className="hero-editorial-row hero-editorial-row--indigo">
          <span>BUILT BY CURIOSITY — SHAPED IN CODE — </span>
          <span>BUILT BY CURIOSITY — SHAPED IN CODE — </span>
        </div>

        <div ref={lineBottomRef} className="hero-editorial-row hero-editorial-row--charcoal">
          <span>SYSTEMS · HARDWARE · INTERACTIVE WEB · </span>
          <span>SYSTEMS · HARDWARE · INTERACTIVE WEB · </span>
        </div>
      </div>

      {/* Supporting editorial label & statement subordinate to the central photograph */}
      <div ref={aboutTeaserRef} className="hero-about-teaser">
        <span className="hero-about-eyebrow">// ABOUT SHAHEEM</span>
        <p className="hero-about-statement">
          <span className="hero-about-saffron">EXPLORING</span> SYSTEMS, BUILDING
          INTERFACES, AND <span className="hero-about-saffron">EXPERIMENTING</span> WITH
          HOW THE DIGITAL WORLD WORKS.
        </p>
      </div>
    </div>
  );
}
