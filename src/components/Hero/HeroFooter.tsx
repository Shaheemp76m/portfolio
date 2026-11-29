import type { RefObject } from 'react';

export interface HeroFooterProps {
  footerRef: RefObject<HTMLElement | null>;
}

const DISCIPLINES = [
  'SYSTEMS',
  'CYBERSECURITY',
  'HARDWARE',
  'INTERACTIVE WEB',
] as const;

/**
 * Bottom editorial band with Shaheem's personal statement and discipline tags.
 */
export function HeroFooter({ footerRef }: HeroFooterProps) {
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
    </footer>
  );
}
