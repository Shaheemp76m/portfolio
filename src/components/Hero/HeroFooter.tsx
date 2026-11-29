import type { RefObject } from 'react';

export interface HeroFooterProps {
  footerRef: RefObject<HTMLElement | null>;
  scrollIndicatorRef: RefObject<HTMLDivElement | null>;
}

const DISCIPLINES = [
  'SYSTEMS',
  'CYBERSECURITY',
  'HARDWARE',
  'INTERACTIVE WEB',
] as const;

/**
 * Bottom editorial band with Shaheem's personal statement, discipline tags,
 * and animated scroll indicator.
 */
export function HeroFooter({ footerRef, scrollIndicatorRef }: HeroFooterProps) {
  return (
    <footer ref={footerRef} className="hero-footer">
      <div className="hero-bio-block">
        <p className="hero-bio-copy">
          I&apos;m Shaheem. I explore technology, build things and constantly
          experiment with how the digital world works.
        </p>

        <div className="hero-disciplines" aria-label="Areas of exploration">
          {DISCIPLINES.map((label) => (
            <span key={label} className="hero-chip">
              {label}
            </span>
          ))}
        </div>
      </div>

      <div ref={scrollIndicatorRef} className="hero-scroll-indicator">
        <div className="hero-scroll-text">
          <span>SCROLL TO EXPLORE</span>
          <span className="text-[0.625rem] opacity-70">HERO // 01</span>
        </div>
        <div className="hero-scroll-track" aria-hidden="true">
          <span className="hero-scroll-dot" />
        </div>
      </div>
    </footer>
  );
}
