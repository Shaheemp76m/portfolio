import type { RefObject } from 'react';

export interface FeaturedObjectProps {
  shellRef: RefObject<HTMLDivElement | null>;
  shadowRef: RefObject<HTMLDivElement | null>;
  idleRef: RefObject<HTMLDivElement | null>;
  pointerRef: RefObject<HTMLDivElement | null>;
  labelRef: RefObject<HTMLDivElement | null>;
}

/**
 * Editorial floating object: Orange Flipper Zero.
 * Positioned as a personal-interest hardware artifact overlapping the headline,
 * with layered refs for entrance, independent shadow, idle float, and pointer shift.
 */
export function FeaturedObject({
  shellRef,
  shadowRef,
  idleRef,
  pointerRef,
  labelRef,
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

        <div ref={labelRef} className="hero-object-label" aria-hidden="true">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FF7A00]" />
          <span>OBJ.01 // HARDWARE</span>
        </div>
      </div>
    </div>
  );
}
