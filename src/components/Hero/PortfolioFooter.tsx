import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SIGNATURE_STROKES } from './SignatureOverlay';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../config/contact';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const PAGE_LINKS = [
  { label: 'HOME', target: 'top' },
  { label: 'ABOUT', target: '#about' },
  { label: 'PROJECTS', target: '#projects' },
  { label: 'EXPERIMENTS', target: '#perspectives' },
  { label: 'CONTACT', target: '#contact' },
] as const;

/**
 * Architectural SVG clip-path derived from the live reference silhouette:
 * flat corner radius, curved upper-center arch (38%..62.6%), and stepped
 * bottom-left / bottom-right corner pockets housing the legal baseline on desktop/tablet.
 */
function buildPanelClipPath(w: number, h: number): string {
  if (w <= 0 || h <= 0) return '';

  const isMobile = w < 640;
  const r = isMobile ? 16 : Math.min(26, Math.max(16, w * 0.018));

  // Upper flat baseline & curved dome crown (matches 4.85% ratio on desktop)
  const topY = isMobile ? 18 : Math.min(36, Math.max(24, h * 0.0485));
  const crownStart = w * (isMobile ? 0.24 : 0.378);
  const crownTopLeft = w * (isMobile ? 0.34 : 0.445);
  const crownTopRight = w * (isMobile ? 0.66 : 0.555);
  const crownEnd = w * (isMobile ? 0.76 : 0.622);

  // Lower center bay & stepped outer corner pockets (exact 28px pocket height on desktop/tablet)
  const botStep = isMobile ? 14 : 28;
  const botFlatY = h - botStep;
  const leftLedgeEnd = isMobile ? w * 0.16 : Math.max(280, w * 0.23);
  const leftSlopeEnd = leftLedgeEnd + (isMobile ? 22 : 42);
  const rightSlopeStart = isMobile ? w * 0.84 - 22 : w - Math.max(175, w * 0.14) - 42;
  const rightLedgeStart = rightSlopeStart + (isMobile ? 22 : 42);

  return [
    `M 0 ${topY + r}`,
    `Q 0 ${topY} ${r} ${topY}`,
    `L ${crownStart} ${topY}`,
    `C ${crownStart + (crownTopLeft - crownStart) * 0.45} ${topY} ${crownTopLeft - (crownTopLeft - crownStart) * 0.4} 0 ${crownTopLeft} 0`,
    `L ${crownTopRight} 0`,
    `C ${crownTopRight + (crownEnd - crownTopRight) * 0.4} 0 ${crownEnd - (crownEnd - crownTopRight) * 0.45} ${topY} ${crownEnd} ${topY}`,
    `L ${w - r} ${topY}`,
    `Q ${w} ${topY} ${w} ${topY + r}`,
    `L ${w} ${botFlatY - r}`,
    `Q ${w} ${botFlatY} ${w - r} ${botFlatY}`,
    `L ${rightLedgeStart} ${botFlatY}`,
    `C ${rightLedgeStart - 16} ${botFlatY} ${rightSlopeStart + 16} ${h} ${rightSlopeStart} ${h}`,
    `L ${leftSlopeEnd} ${h}`,
    `C ${leftSlopeEnd - 16} ${h} ${leftLedgeEnd + 16} ${botFlatY} ${leftLedgeEnd} ${botFlatY}`,
    `L ${r} ${botFlatY}`,
    `Q 0 ${botFlatY} 0 ${botFlatY - r}`,
    'Z',
  ].join(' ');
}

/**
 * Framed editorial footer & contact finale reconstructed from the live reference
 * architecture, adapted to Shaheem's Warm Ivory, Saffron (#D9A441), Indigo (#2C2A63), and Charcoal palette.
 */
export function PortfolioFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const clipPathRef = useRef<SVGPathElement>(null);
  const reducedMotion = useReducedMotion();
  const [contactOpen, setContactOpen] = useState(false);

  const configuredSocials = SOCIAL_LINKS.filter(
    (item): item is { id: typeof item.id; label: string; href: string } =>
      Boolean(item.href),
  );

  const currentYear = new Date().getFullYear();

  const handleNavigate = (target: string) => {
    if (target === 'top') {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      return;
    }

    if (target === '#contact') {
      setContactOpen(true);
    }

    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const panel = panelRef.current;
    const pathEl = clipPathRef.current;
    if (!panel || !pathEl) return;

    const updateClip = () => {
      const rect = panel.getBoundingClientRect();
      const d = buildPanelClipPath(rect.width, rect.height);
      if (d) {
        pathEl.setAttribute('d', d);
      }
    };

    updateClip();
    const ro = new ResizeObserver(updateClip);
    ro.observe(panel);
    return () => ro.disconnect();
  }, [contactOpen]);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer || reducedMotion) return;

    let played = false;
    const ctx = gsap.context(() => {}, footerRef);

    const playEntrance = () => {
      if (played) return;
      played = true;

      ctx.add(() => {
        const panel = footer.querySelector<HTMLElement>('.pf-panel');
        const headlineLines = footer.querySelectorAll<HTMLElement>('.pf-headline-line');
        const signature = footer.querySelector<HTMLElement>('.pf-signature');
        const portrait = footer.querySelector<HTMLElement>('.pf-portrait-img');
        const sideCols = footer.querySelectorAll<HTMLElement>('.pf-side-col');
        const ctaWrap = footer.querySelector<HTMLElement>('.pf-cta-wrap');

        const tl = gsap.timeline();
        if (panel) {
          tl.from(panel, { y: 18, duration: 0.6, ease: 'power2.out' }, 0);
        }
        if (signature) {
          tl.from(signature, { opacity: 0, y: 12, duration: 0.55, ease: 'power2.out' }, 0.08);
        }
        if (headlineLines.length) {
          tl.from(
            headlineLines,
            { opacity: 0, y: 20, stagger: 0.09, duration: 0.6, ease: 'power2.out' },
            0.12,
          );
        }
        if (portrait) {
          tl.from(portrait, { opacity: 0, y: 30, duration: 0.75, ease: 'power2.out' }, 0.16);
        }
        if (sideCols.length) {
          tl.from(
            sideCols,
            { opacity: 0, y: 16, stagger: 0.07, duration: 0.55, ease: 'power2.out' },
            0.24,
          );
        }
        if (ctaWrap) {
          tl.from(ctaWrap, { opacity: 0, y: 14, duration: 0.5, ease: 'power2.out' }, 0.3);
        }
      });
    };

    const rect = footer.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      playEntrance();
      return () => ctx.revert();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          playEntrance();
          observer.disconnect();
        }
      },
      { threshold: 0.03 },
    );
    observer.observe(footer);

    return () => {
      observer.disconnect();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="pf-footer"
      aria-label="Portfolio footer and contact"
    >
      {/* Overhead radial gradient layer bridging Warm Ivory above into Saffron/Amber around the card */}
      <div className="pf-outer-gradient" aria-hidden="true" />

      {/* Gradient top runway mirroring `.spacer._14rem` above `.c.is-footer` */}
      <div className="pf-top-runway" aria-hidden="true" />

      {/* Hidden SVG clipPath defining the exact notched crown & stepped lower corner pockets */}
      <svg className="pf-clip-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="pf-panel-clip" clipPathUnits="userSpaceOnUse">
            <path ref={clipPathRef} />
          </clipPath>
        </defs>
      </svg>

      {/* Proportional outer container padding (`.c.is-footer`) */}
      <div className="pf-frame">
        <div className="pf-layout-w">
          {/* Solid dark charcoal inner card clipped to architectural frame silhouette */}
          <div ref={panelRef} className="pf-panel">
            {/* Subtle Warm Stone topographic contours */}
            <svg
              className="pf-contours"
              viewBox="0 0 1600 900"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M -60,210 C 190,110 340,340 580,260 C 820,180 980,40 1240,140 C 1420,210 1540,120 1680,190"
                stroke="rgba(170, 164, 151, 0.14)"
                strokeWidth="1.2"
              />
              <path
                d="M -40,640 C 210,520 390,740 660,650 C 910,565 1120,760 1390,620 C 1510,555 1590,610 1660,570"
                stroke="rgba(170, 164, 151, 0.12)"
                strokeWidth="1.2"
              />
              <ellipse
                cx="800"
                cy="430"
                rx="480"
                ry="290"
                transform="rotate(-8 800 430)"
                stroke="rgba(170, 164, 151, 0.1)"
                strokeWidth="1.1"
              />
            </svg>

            {/* Upper-center signature & two-line statement positioned at reference height */}
            <div className="pf-hero-block">
              <div className="pf-signature" aria-hidden="true">
                <svg viewBox="0 0 3098 1265" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {SIGNATURE_STROKES.map((d, index) => (
                    <path
                      key={index}
                      d={d}
                      stroke="#D9A441"
                      strokeWidth={index === 3 ? 28 : 24}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </svg>
              </div>

              <h2 className="pf-headline">
                <span className="pf-headline-line">
                  <span className="pf-headline-sans">CURIOUS</span>{' '}
                  <span className="pf-headline-serif">BY NATURE.</span>
                </span>
                <span className="pf-headline-line">
                  <span className="pf-headline-sans">BUILT TO</span>{' '}
                  <span className="pf-headline-serif">UNDERSTAND.</span>
                </span>
              </h2>
            </div>

            {/* Middle stage: symmetrically positioned Left Nav & Right Social column */}
            <div className="pf-stage">
              <nav className="pf-side-col pf-side-col--left" aria-label="Footer page navigation">
                <span className="pf-col-label">PAGES</span>
                <ul className="pf-link-list">
                  {PAGE_LINKS.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        className="pf-nav-link"
                        onClick={() => handleNavigate(item.target)}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="pf-touch-link"
                  onClick={() => setContactOpen((prev) => !prev)}
                  aria-expanded={contactOpen}
                  aria-controls="pf-contact-drawer"
                >
                  GET IN TOUCH
                </button>
              </nav>

              <div className="pf-side-col pf-side-col--right" aria-label="Social links">
                <span className="pf-col-label">FOLLOW ME</span>
                <ul className="pf-link-list">
                  {configuredSocials.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pf-nav-link"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Central foreground portrait flush at bottom edge of `.pf-panel` */}
            <div className="pf-portrait-wrap">
              <img
                src="/assets/shaheem-cutout.png"
                alt="Shaheem portrait"
                className="pf-portrait-img"
                decoding="async"
                draggable={false}
              />
            </div>

            {/* Lower-center Contact CTA */}
            <div className="pf-bottom-band">
              <div className="pf-cta-wrap">
                <p className="pf-cta-eyebrow">LET&apos;S BUILD SOMETHING.</p>
                <button
                  type="button"
                  className="pf-cta-btn"
                  onClick={() => setContactOpen((prev) => !prev)}
                  aria-expanded={contactOpen}
                  aria-controls="pf-contact-drawer"
                >
                  <span>CONTACT ME</span>
                  <span className="pf-cta-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              </div>

              {contactOpen && (
                <div
                  id="pf-contact-drawer"
                  className="pf-contact-drawer"
                  role="region"
                  aria-label="Direct contact options"
                >
                  <div className="pf-contact-drawer-inner">
                    {CONTACT_EMAIL ? (
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="pf-contact-pill pf-contact-pill--primary"
                      >
                        {CONTACT_EMAIL}
                      </a>
                    ) : (
                      <span className="pf-contact-note">
                        Configure <code>CONTACT_EMAIL</code> in <code>src/config/contact.ts</code>
                      </span>
                    )}

                    {configuredSocials.map((item) => (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pf-contact-pill"
                      >
                        {item.label} ↗
                      </a>
                    ))}

                    <button
                      type="button"
                      className="pf-contact-close"
                      onClick={() => setContactOpen(false)}
                      aria-label="Close contact options"
                    >
                      CLOSE
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom legal baseline tucked cleanly inside the stepped corner pockets */}
          <div className="pf-legal-bar">
            <span className="pf-legal-copy">
              &copy; {currentYear} SHAHEEM. ALL RIGHTS RESERVED.
            </span>
            <button
              type="button"
              className="pf-back-top"
              onClick={() => handleNavigate('top')}
            >
              BACK TO TOP ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
