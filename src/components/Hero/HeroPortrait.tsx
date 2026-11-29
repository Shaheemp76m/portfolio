import type { RefObject } from 'react';

export interface HeroPortraitProps {
  portraitRef: RefObject<HTMLDivElement | null>;
}

/**
 * Shaheem's transparent-background portrait cutout.
 * Renders in front of the SHAHEEM headline (z-index 20).
 * The PNG has a genuine alpha channel — no CSS masking or background removal needed.
 */
export function HeroPortrait({ portraitRef }: HeroPortraitProps) {
  return (
    <div ref={portraitRef} className="hero-portrait-wrap" aria-hidden="true">
      <img
        src="/assets/shaheem-cutout.png"
        alt="Shaheem"
        className="hero-portrait-img"
        draggable={false}
      />
    </div>
  );
}
