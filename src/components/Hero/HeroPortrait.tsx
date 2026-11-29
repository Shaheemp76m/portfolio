import type { RefObject } from 'react';
import { LiquidMaskReveal } from './LiquidMaskReveal';

export interface HeroPortraitProps {
  portraitRef: RefObject<HTMLDivElement | null>;
  reducedMotion?: boolean;
}

/**
 * Shaheem's transparent-background portrait cutout with interactive liquid-mask reveal.
 * Renders in front of the SHAHEEM headline (z-index 20).
 * Normal portrait (`shaheem-cutout.png`) remains visible by default and if JS fails.
 */
export function HeroPortrait({ portraitRef, reducedMotion = false }: HeroPortraitProps) {
  return (
    <div ref={portraitRef} className="hero-portrait-wrap" aria-hidden="true">
      <div className="hero-portrait-stage">
        <img
          src="/assets/shaheem-cutout.png"
          alt="Shaheem"
          className="hero-portrait-img"
          draggable={false}
        />
        <LiquidMaskReveal reducedMotion={reducedMotion} />
      </div>
    </div>
  );
}
