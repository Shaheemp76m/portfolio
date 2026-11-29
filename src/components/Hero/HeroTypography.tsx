import type { RefObject } from 'react';

export interface HeroTypographyProps {
  metaRef: RefObject<HTMLDivElement | null>;
  lineTopRef: RefObject<HTMLSpanElement | null>;
  lineBottomRef: RefObject<HTMLSpanElement | null>;
  lineTopParallaxRef: RefObject<HTMLDivElement | null>;
  lineBottomParallaxRef: RefObject<HTMLDivElement | null>;
  activeTopicLabel: string;
}

/**
 * Dominant asymmetrical display typography with overflow-clipped mask wrappers
 * and independent parallax wrappers so intro and scroll transforms never collide.
 */
export function HeroTypography({
  metaRef,
  lineTopRef,
  lineBottomRef,
  lineTopParallaxRef,
  lineBottomParallaxRef,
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
    </div>
  );
}
