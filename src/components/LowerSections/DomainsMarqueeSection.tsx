import { useRef } from 'react';
import { TECH_IDENTITY } from '../../config/contact';
import { SITE_COLORS } from '../../config/site';
import { useHeadingReveal } from '../../hooks/useHeadingReveal';
import { SIGNATURE_STROKES } from '../Hero/SignatureOverlay';

const CORE_DOMAINS = [
  ...TECH_IDENTITY,
  'SYSTEMS',
  'OPEN SOURCE',
] as const;

/**
 * Partners & Campaigns structural adaptation presenting Shaheem's core
 * engineering domains beneath an oversized Saffron signature sweep
 * and a subtle GPU-accelerated marquee strip.
 */
export function DomainsMarqueeSection() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  useHeadingReveal(headingRef, { color: SITE_COLORS.indigo });
  useHeadingReveal(copyRef, { color: SITE_COLORS.saffron, delay: 0.12 });

  return (
    <section
      id="domains"
      className="domains-section"
      aria-labelledby="domains-heading"
    >
      <div className="domains-inner">
        <header className="domains-header">
          <div className="domains-title-col">
            <h2 ref={headingRef} id="domains-heading" className="domains-heading">
              <span className="domains-heading-sans">DOMAINS</span>
              <span className="domains-heading-serif">&amp; DISCIPLINES</span>
            </h2>
          </div>

          <div className="domains-copy-col">
            <p ref={copyRef} className="domains-copy">
              Focused on open tools, Linux ecosystems, and practical technical
              disciplines spanning everyday builds and experiments.
            </p>
          </div>
        </header>

        <div className="domains-stage">
          {/* Oversized decorative Saffron signature sweep mirroring reference backdrop */}
          <div className="domains-signature-backdrop" aria-hidden="true">
            <svg viewBox="0 0 3098 1265" fill="none" xmlns="http://www.w3.org/2000/svg">
              {SIGNATURE_STROKES.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  stroke="#D9A441"
                  strokeWidth={idx === 3 ? 34 : 30}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </svg>
          </div>

          {/* Continuous seamless two-track typographic marquee */}
          <div
            className="domains-marquee"
            aria-label="Technology domains and interests"
          >
            <div className="domains-marquee-track">
              {[0, 1].map((dupIdx) => (
                <ul
                  key={dupIdx}
                  className="domains-marquee-list"
                  aria-hidden={dupIdx === 1 ? true : undefined}
                >
                  {CORE_DOMAINS.map((item) => (
                    <li key={`${dupIdx}-${item}`} className="domains-marquee-item">
                      <span className="domains-marquee-label">{item}</span>
                      <span className="domains-marquee-sep" aria-hidden="true">
                        /
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
