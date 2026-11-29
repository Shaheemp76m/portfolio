import type { RefObject } from 'react';
import { LiquidMaskReveal } from './LiquidMaskReveal';

export interface HeroPortraitProps {
  portraitRef: RefObject<HTMLDivElement | null>;
  faceHitboxRef?: RefObject<HTMLDivElement | null>;
  reducedMotion?: boolean;
}

/**
 * Shaheem's transparent-background portrait cutout with interactive liquid-mask reveal.
 * Renders inside the unified hero photograph unit in front of the SHAHEEM headline.
 */
export function HeroPortrait({
  portraitRef,
  faceHitboxRef,
  reducedMotion = false,
}: HeroPortraitProps) {
  return (
    <div ref={portraitRef} className="hero-portrait-wrap" aria-hidden="true">
      <div className="hero-portrait-stage">
        <img
          src="/assets/shaheem-cutout.png"
          alt="Shaheem"
          className="hero-portrait-img"
          draggable={false}
        />
        <LiquidMaskReveal
          reducedMotion={reducedMotion}
          hitboxRef={faceHitboxRef}
        />
      </div>
    </div>
  );
}
