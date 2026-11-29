import type { RefObject } from 'react';

export interface FeaturedObjectProps {
  shellRef: RefObject<HTMLDivElement | null>;
  shadowRef: RefObject<HTMLDivElement | null>;
  idleRef: RefObject<HTMLDivElement | null>;
  pointerRef: RefObject<HTMLDivElement | null>;
}

/**
 * Editorial floating object: Custom CyberDeck.
 * Positioned as a personal-interest hardware artifact overlapping the headline,
 * with layered refs for entrance, independent shadow, idle float, and pointer shift.
 */
export function FeaturedObject({
  shellRef,
  shadowRef,
  idleRef,
  pointerRef,
}: FeaturedObjectProps) {
  return (
    <div className="hero-object-anchor">
      <div ref={shellRef} className="hero-object-shell">
        <div ref={shadowRef} className="hero-object-shadow" aria-hidden="true" />

        <div ref={idleRef} className="hero-object-idle">
          <div ref={pointerRef} className="hero-object-pointer">
            <img
              src="/assets/cybrdeck.webp"
              alt="Custom yellow and black handheld CyberDeck hardware device floating across the portfolio headline"
              width={903}
              height={1382}
              fetchPriority="high"
              decoding="sync"
              draggable={false}
              className="hero-object-img"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
