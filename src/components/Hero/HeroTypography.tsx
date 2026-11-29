import type { RefObject } from 'react';

export interface HeroTypographyProps {
  metaRef: RefObject<HTMLDivElement | null>;
  lineTopRef: RefObject<HTMLSpanElement | null>;
  lineBottomRef: RefObject<HTMLSpanElement | null>;
  lineTopParallaxRef: RefObject<HTMLDivElement | null>;
  lineBottomParallaxRef: RefObject<HTMLDivElement | null>;
  flourishPathRef: RefObject<SVGPathElement | null>;
  flourishDotRef: RefObject<SVGCircleElement | null>;
  activeTopicLabel: string;
}

/**
 * Dominant asymmetrical display typography with overflow-clipped mask wrappers,
 * separate parallax layers, and a progressive SVG stroke-dashoffset flourish
 * inspired by the reference wordmark treatment.
 */
export function HeroTypography({
  metaRef,
  lineTopRef,
  lineBottomRef,
  lineTopParallaxRef,
  lineBottomParallaxRef,
  flourishPathRef,
  flourishDotRef,
  activeTopicLabel,
}: HeroTypographyProps) {
  return (
    <div className="hero-headline-wrap">
      <div ref={metaRef} className="hero-typo-meta">
        <span>[ {activeTopicLabel} ]</span>
        <span className="hero-typo-rule" aria-hidden="true" />
        <span>EDITION 01</span>
      </div>

      <h1 className="m-0">
        <span className="hero-line-mask hero-line-mask--top block">
          <span ref={lineTopParallaxRef} className="block">
            <span
              ref={lineTopRef}
              className="hero-headline-line hero-headline-line--top"
            >
              BUILT BY
            </span>
          </span>
        </span>

        <span className="hero-line-mask hero-line-mask--bottom block">
          <span ref={lineBottomParallaxRef} className="block">
            <span
              ref={lineBottomRef}
              className="hero-headline-line hero-headline-line--bottom"
            >
              CURIOSITY.
            </span>
          </span>
        </span>
      </h1>

      {/* Drawn graphic flourish stroke positioned outside overflow-hidden mask */}
      <div className="hero-flourish-wrap" aria-hidden="true">
        <svg
          className="hero-curiosity-flourish"
          viewBox="0 0 540 90"
          fill="none"
        >
          <path
            ref={flourishPathRef}
            d="M 18,44 C 135,24 252,64 368,36 C 430,21 472,16 492,34 C 506,46 490,64 472,56 C 458,49 468,26 498,32 C 516,36 524,42 528,38"
            stroke="#0F0F0C"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            ref={flourishDotRef}
            cx="530"
            cy="62"
            r="6.5"
            fill="#0F0F0C"
          />
        </svg>
      </div>
    </div>
  );
}
