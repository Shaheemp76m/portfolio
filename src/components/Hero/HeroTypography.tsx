import type { RefObject } from 'react';

export interface HeroTypographyProps {
  shaheemRef: RefObject<HTMLHeadingElement | null>;
}

/**
 * Full-bleed SHAHEEM display headline — the dominant visual layer of the hero.
 * Sits behind the portrait (z-index 10) on the yellow canvas.
 */
export function HeroTypography({ shaheemRef }: HeroTypographyProps) {
  return (
    <div className="hero-headline-wrap" aria-hidden="false">
      <h1 ref={shaheemRef} className="hero-shaheem-text">
        <span className="hero-shaheem-glyphs">SHAHEEM</span>
      </h1>
    </div>
  );
}
