import type { RefObject } from 'react';

export interface HeroBackgroundProps {
  introCurtainRef: RefObject<HTMLDivElement | null>;
  progressBarRef: RefObject<HTMLDivElement | null>;
}

/**
 * Minimal, unobtrusive loading curtain using the Warm Ivory / Deep Indigo / Saffron palette.
 * Transitions cleanly into the hero once initial assets settle.
 */
export function HeroBackground({
  introCurtainRef,
  progressBarRef,
}: HeroBackgroundProps) {
  return (
    <div ref={introCurtainRef} className="hero-intro-curtain" aria-hidden="true">
      <div className="hero-loader-track">
        <div ref={progressBarRef} className="hero-loader-fill" />
      </div>
    </div>
  );
}
