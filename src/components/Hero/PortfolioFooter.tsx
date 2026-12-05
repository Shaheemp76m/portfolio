import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SIGNATURE_STROKES } from './SignatureOverlay';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../config/contact';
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
 * Generates an organic stepped architectural SVG path for `.pf-panel` matching the reference's
 * curved top-center notch crown and stepped bottom-left/bottom-right corner transitions.
 */
function buildPanelClipPath(w: number, h: number): string {
  if (w <= 0 || h <= 0) return '';

  const isMobile = w < 640;
  const r = isMobile ? 18 : Math.min(26, w * 0.02);

  // Top edge baseline & center curved dome/notch
  const topY = isMobile ? 16 : Math.min(34, Math.max(22, h * 0.048));
  const notchHalf = isMobile ? Math.min(82, w * 0.23) : Math.min(185, Math.max(115, w * 0.135));
  const notchShoulder = notchHalf * 0.36;
  const cx = w / 2;

  // Bottom edge center bay & stepped outer corner ledges
  const botStep = isMobile ? 12 : Math.min(18, Math.max(12, h * 0.025));
  const botFlatY = h - botStep;
  const ledgeW = isMobile ? Math.min(68, w * 0.19) : Math.min(235, Math.max(110, w * 0.172));
  const ledgeCurve = isMobile ? 22 : 42;

  return [
    `M 0 ${topY + r}`,
    `Q 0 ${topY} ${r} ${topY}`,
    `L ${cx - notchHalf - notchShoulder} ${topY}`,
    `C ${cx - notchHalf - notchShoulder * 0.35} ${topY} ${cx - notchHalf + notchShoulder * 0.15} 0 ${cx - notchHalf + notchShoulder * 0.75} 0`,
    `L ${cx + notchHalf - notchShoulder * 0.75} 0`,
    `C ${cx + notchHalf - notchShoulder * 0.15} 0 ${cx + notchHalf + notchShoulder * 0.35} ${topY} ${cx + notchHalf + notchShoulder} ${topY}`,
    `L ${w - r} ${topY}`,
    `Q ${w} ${topY} ${w} ${topY + r}`,
    `L ${w} ${botFlatY - r}`,
    `Q ${w} ${botFlatY} ${w - r} ${botFlatY}`,
    `L ${w - ledgeW + ledgeCurve} ${botFlatY}`,
    `C ${w - ledgeW + ledgeCurve * 0.35} ${botFlatY} ${w - ledgeW - ledgeCurve * 0.15} ${h} ${w - ledgeW - ledgeCurve * 0.7} ${h}`,
    `L ${ledgeW + ledgeCurve * 0.7} ${h}`,
    `C ${ledgeW + ledgeCurve * 0.15} ${h} ${ledgeW - ledgeCurve * 0.35} ${botFlatY} ${ledgeW - ledgeCurve} ${botFlatY}`,
    `L ${r} ${botFlatY}`,
    `Q 0 ${botFlatY} 0 ${botFlatY - r}`,
    'Z',
  ].join(' ');
}

/**
 * Framed editorial footer & contact finale inspired by the reference composition,
 * adapted to Shaheem's Warm Ivory, Deep Indigo (#2C2A63), Saffron (#D9A441), and Navy-Charcoal palette.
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

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer || reducedMotion) return;

    const ctx = gsap.context(() => {
      const panel = footer.querySelector<HTMLElement>('.pf-panel');
      const headlineLines = footer.querySelectorAll<HTMLElement>('.pf-headline-line');
      const signature = footer.querySelector<HTMLElement>('.pf-signature');
      const portrait = footer.querySelector<HTMLElement>('.pf-portrait-img');
      const sideCols = footer.querySelectorAll<HTMLElement>('.pf-side-col');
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
      {/* Hidden SVG clipPath defining the organic notched & stepped inner panel edge */}
      <svg className="pf-clip-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="pf-panel-clip" clipPathUnits="userSpaceOnUse">
            <path ref={clipPathRef} />
          </clipPath>
        </defs>
      </svg>

      {/* Prominent Saffron (#D9A441) outer frame */}
      <div className="pf-frame">
        {/* Main deep navy-charcoal panel clipped cleanly by the organic architectural contour */}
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

          {/* Middle stage: Left Navigation & Right Social column flanking central portrait */}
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

          {/* Central layered foreground portrait extending all the way to the lower edge */}
          <div className="pf-portrait-wrap">
            <img
              src="/assets/shaheem-cutout.png"
              alt="Shaheem portrait"
              className="pf-portrait-img"
              decoding="async"
              draggable={false}
            />
          </div>

          {/* Bottom-center CTA anchored close to the lower boundary */}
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

        {/* Minimal bottom legal strip inside the lower saffron boundary */}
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
