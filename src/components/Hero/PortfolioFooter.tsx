import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SIGNATURE_STROKES } from './SignatureOverlay';
import { CONTACT_EMAIL, SOCIAL_LINKS, TECH_IDENTITY } from '../../config/contact';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const PAGE_LINKS = [
  { label: 'HOME', target: 'top' },
  { label: 'ABOUT', target: '#about' },
  { label: 'PROJECTS', target: '#collage' },
  { label: 'EXPERIMENTS', target: '#perspectives' },
  { label: 'CONTACT', target: '#contact' },
] as const;

/**
 * Framed editorial footer & contact finale inspired by the reference composition,
 * adapted to Shaheem's Warm Ivory, Deep Indigo (#2C2A63), Saffron (#D9A441), and Charcoal palette.
 */
export function PortfolioFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [contactOpen, setContactOpen] = useState(false);

  const configuredSocials = SOCIAL_LINKS.filter(
    (item): item is { id: typeof item.id; label: string; href: string } =>
      Boolean(item.href),
  );

  const leftTech = TECH_IDENTITY.slice(0, 3);
  const rightTech = TECH_IDENTITY.slice(3);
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

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer || reducedMotion) return;

    const ctx = gsap.context(() => {
      const panel = footer.querySelector<HTMLElement>('.pf-panel');
      const headlineLines = footer.querySelectorAll<HTMLElement>('.pf-headline-line');
      const signature = footer.querySelector<HTMLElement>('.pf-signature');
      const portrait = footer.querySelector<HTMLElement>('.pf-portrait-img');
      const sideCols = footer.querySelectorAll<HTMLElement>('.pf-side-col');
      const techStrip = footer.querySelector<HTMLElement>('.pf-tech-strip');
      const ctaWrap = footer.querySelector<HTMLElement>('.pf-cta-wrap');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: 'top 94%',
          once: true,
          refreshPriority: -2,
        },
      });

      if (panel) {
        tl.from(panel, { y: 18, duration: 0.6, ease: 'power2.out' }, 0);
      }
      if (signature) {
        tl.from(signature, { opacity: 0, y: 12, duration: 0.55, ease: 'power2.out' }, 0.12);
      }
      if (headlineLines.length) {
        tl.from(
          headlineLines,
          { opacity: 0, y: 22, stagger: 0.1, duration: 0.65, ease: 'power2.out' },
          0.16,
        );
      }
      if (portrait) {
        tl.from(portrait, { opacity: 0, y: 36, duration: 0.8, ease: 'power2.out' }, 0.2);
      }
      if (sideCols.length) {
        tl.from(
          sideCols,
          { opacity: 0, y: 18, stagger: 0.08, duration: 0.6, ease: 'power2.out' },
          0.32,
        );
      }
      if (ctaWrap) {
        tl.from(ctaWrap, { opacity: 0, y: 16, duration: 0.55, ease: 'power2.out' }, 0.4);
      }
      if (techStrip) {
        tl.from(techStrip, { opacity: 0, y: 12, duration: 0.55, ease: 'power2.out' }, 0.48);
      }
    }, footerRef);

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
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
      {/* Prominent Saffron (#D9A441) outer frame */}
      <div className="pf-frame">
        {/* Smooth curved top-center notch crown */}
        <svg
          className="pf-top-notch-svg"
          viewBox="0 0 320 34"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 0 34 C 36 34 46 2 84 2 L 236 2 C 274 2 284 34 320 34 Z"
            fill="#1B1A1D"
          />
        </svg>

        {/* Main deep charcoal dark panel */}
        <div className="pf-panel">
          {/* Bottom corner Saffron ledges matching reference silhouette */}
          <svg
            className="pf-corner-ledge pf-corner-ledge--left"
            viewBox="0 0 220 22"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M 0 0 L 178 0 C 198 0 202 22 220 22 L 0 22 Z" fill="#D9A441" />
          </svg>
          <svg
            className="pf-corner-ledge pf-corner-ledge--right"
            viewBox="0 0 220 22"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M 0 22 C 18 22 22 0 42 0 L 220 0 L 220 22 Z" fill="#D9A441" />
          </svg>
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

          {/* Upper-center signature + two-line statement */}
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

          {/* Middle three-zone stage: Left Navigation | Central Portrait | Right Socials */}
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

            {/* Central layered foreground portrait anchored to panel bottom */}
            <div className="pf-portrait-wrap">
              <img
                src="/assets/shaheem-cutout.png"
                alt="Shaheem portrait"
                className="pf-portrait-img"
                decoding="async"
                draggable={false}
              />
            </div>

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

          {/* Bottom-center CTA + Bottom technical identity strip */}
          <div className="pf-bottom-band">
            <div className="pf-tech-strip" aria-label="Technical identity">
              <div className="pf-tech-group pf-tech-group--left">
                {leftTech.map((item) => (
                  <span key={item} className="pf-tech-item">
                    {item}
                  </span>
                ))}
              </div>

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

              <div className="pf-tech-group pf-tech-group--right">
                {rightTech.map((item) => (
                  <span key={item} className="pf-tech-item">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Minimal, restrained contact drawer */}
            {contactOpen && (
              <div id="pf-contact-drawer" className="pf-contact-drawer" role="region" aria-label="Direct contact options">
                <div className="pf-contact-drawer-inner">
                  {CONTACT_EMAIL ? (
                    <a href={`mailto:${CONTACT_EMAIL}`} className="pf-contact-pill pf-contact-pill--primary">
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

        {/* Bottom legal strip on the Saffron frame */}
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
    </footer>
  );
}
