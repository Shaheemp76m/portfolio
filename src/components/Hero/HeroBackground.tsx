import type { RefObject } from 'react';
import { DotPattern } from './DotPattern';

export interface HeroBackgroundProps {
  introCurtainRef: RefObject<HTMLDivElement | null>;
  introCoreRef: RefObject<SVGSVGElement | null>;
  yellowCanvasRef: RefObject<HTMLDivElement | null>;
  primaryScrollRef: RefObject<SVGGElement | null>;
  primaryClusterRef: RefObject<SVGGElement | null>;
  secondaryClusterRef: RefObject<SVGGElement | null>;
  accentMarksRef: RefObject<SVGGElement | null>;
  isCompactViewport: boolean;
}

/**
 * Coordinates the graphic Stage 01 curtain, Stage 02 yellow canvas reveal,
 * subtle editorial Swiss hairlines, and halftone dot layers.
 */
export function HeroBackground({
  introCurtainRef,
  introCoreRef,
  yellowCanvasRef,
  primaryScrollRef,
  primaryClusterRef,
  secondaryClusterRef,
  accentMarksRef,
  isCompactViewport,
}: HeroBackgroundProps) {
  return (
    <>
      {/* Stage 01 graphic intro backdrop (defaults invisible in CSS for no-JS resilience) */}
      <div
        ref={introCurtainRef}
        className="hero-intro-curtain flex items-center justify-center"
        aria-hidden="true"
      >
        <svg
          ref={introCoreRef}
          width="340"
          height="340"
          viewBox="0 0 320 320"
          fill="none"
          className="w-[46vmin] h-[46vmin] max-w-[360px] max-h-[360px]"
        >
          <circle cx="160" cy="160" r="118" stroke="#F9E900" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="160" cy="160" r="34" fill="#F9E900" />
          <circle cx="212" cy="112" r="18" fill="#F9E900" />
          <circle cx="106" cy="208" r="16" fill="#F9E900" />
          <circle cx="228" cy="186" r="10" fill="#F9E900" />
          <circle cx="94" cy="134" r="9" fill="#F9E900" />
          <circle cx="164" cy="84" r="7" fill="#F9E900" />
          <circle cx="154" cy="236" r="7" fill="#F9E900" />
          <path d="M160 22 V62 M160 258 V298 M22 160 H62 M258 160 H298" stroke="#F9E900" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Stage 02 yellow canvas reveal expands over the dark intro backdrop */}
      <div ref={yellowCanvasRef} className="hero-canvas-reveal" aria-hidden="true" />

      {/* Editorial Swiss hairline registration grid */}
      <div className="hero-grid-lines" aria-hidden="true">
        <div
          className="absolute inset-y-0 left-[7.5%] w-px bg-[#080808]/12 hidden md:block"
        />
        <div
          className="absolute inset-y-0 right-[8%] w-px bg-[#080808]/12 hidden md:block"
        />
        <div
          className="absolute inset-x-0 top-[56%] h-px bg-[#080808]/10"
        />
      </div>

      {/* Halftone graphic pattern */}
      <DotPattern
        primaryScrollRef={primaryScrollRef}
        primaryClusterRef={primaryClusterRef}
        secondaryClusterRef={secondaryClusterRef}
        accentMarksRef={accentMarksRef}
        compact={isCompactViewport}
      />
    </>
  );
}
