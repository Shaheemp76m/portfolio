import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_COLORS, SITE_CONTENT } from '../../config/site';
import { useHeadingReveal } from '../../hooks/useHeadingReveal';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import unmaskedProfileImg from '../../assets/profile/unmasked-profile.png';
import maskedProfileImg from '../../assets/profile/masked-profile.png';

gsap.registerPlugin(ScrollTrigger);

/**
 * Two-sided opposing editorial section following the collage:
 * masked left profile and unmasked right profile facing inward toward
 * the central ON SYSTEMS / BEYOND THE SURFACE typography.
 */
export function DualProfileSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftHeadingRef = useRef<HTMLHeadingElement>(null);
  const leftCopyRef = useRef<HTMLParagraphElement>(null);
  const rightHeadingRef = useRef<HTMLHeadingElement>(null);
  const rightCopyRef = useRef<HTMLParagraphElement>(null);
  const reducedMotion = useReducedMotion();
  const { left, right } = SITE_CONTENT.dualProfile;

  useHeadingReveal(leftHeadingRef, { triggerRef: sectionRef, direction: 'left', color: SITE_COLORS.indigo });
  useHeadingReveal(leftCopyRef, { triggerRef: sectionRef, direction: 'left', color: SITE_COLORS.saffron, delay: 0.14 });
  useHeadingReveal(rightHeadingRef, { triggerRef: sectionRef, direction: 'right', color: SITE_COLORS.saffron, delay: 0.08 });
  useHeadingReveal(rightCopyRef, { triggerRef: sectionRef, direction: 'right', color: SITE_COLORS.indigo, delay: 0.2 });

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const leftPortrait = section.querySelector<HTMLElement>('.dual-profile-figure--left');
    const rightPortrait = section.querySelector<HTMLElement>('.dual-profile-figure--right');
    const center = section.querySelector<HTMLElement>('.dual-profile-center');

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 92%',
          end: 'bottom bottom',
          scrub: 0.85,
          refreshPriority: -1,
          invalidateOnRefresh: true,
        },
      });

      if (leftPortrait) {
        tl.fromTo(
          leftPortrait,
          { xPercent: -28, yPercent: 14, scale: 1.24 },
          { xPercent: 0, yPercent: 0, scale: 1, ease: 'none', duration: 1, immediateRender: true },
          0,
        );
      }

      if (rightPortrait) {
        tl.fromTo(
          rightPortrait,
          { xPercent: 28, yPercent: 14, scale: 1.24 },
          { xPercent: 0, yPercent: 0, scale: 1, ease: 'none', duration: 1, immediateRender: true },
          0,
        );
      }

      if (center) {
        tl.fromTo(
          center,
          { y: 42, scale: 0.96, opacity: 0.45 },
          { y: 0, scale: 1, opacity: 1, ease: 'power1.out', duration: 0.85, immediateRender: true },
          0.08,
        );
      }
    });

    mm.add('(max-width: 767px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          end: 'top 22%',
          scrub: 0.75,
          refreshPriority: -1,
          invalidateOnRefresh: true,
        },
      });

      if (leftPortrait) {
        tl.fromTo(
          leftPortrait,
          { xPercent: -22, scale: 1.16 },
          { xPercent: 0, scale: 1, ease: 'none', duration: 1, immediateRender: true },
          0,
        );
      }

      if (rightPortrait) {
        tl.fromTo(
          rightPortrait,
          { xPercent: 22, scale: 1.16 },
          { xPercent: 0, scale: 1, ease: 'none', duration: 1, immediateRender: true },
          0,
        );
      }

      if (center) {
        tl.fromTo(
          center,
          { y: 24, opacity: 0.65 },
          { y: 0, opacity: 1, ease: 'none', duration: 0.85, immediateRender: true },
          0.1,
        );
      }
    });

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="dual-profile-section"
      id="perspectives"
      aria-label="On Systems and Beyond the Surface"
    >
      {/* Subtle Warm Stone topographic contours */}
      <svg
        className="dual-profile-contours"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 180,-40 C 310,210 120,460 360,720 C 510,880 860,820 1120,940"
          stroke="rgba(170, 164, 151, 0.34)"
          strokeWidth="1.1"
        />
        <path
          d="M 1360,-20 C 1220,240 1390,510 1140,760 C 980,920 680,860 520,950"
          stroke="rgba(170, 164, 151, 0.34)"
          strokeWidth="1.1"
        />
        <ellipse
          cx="800"
          cy="450"
          rx="320"
          ry="210"
          transform="rotate(-12 800 450)"
          stroke="rgba(170, 164, 151, 0.28)"
          strokeWidth="1.1"
        />
      </svg>

      {/* Opposing side-profile portraits */}
      <div className="dual-profile-portraits">
        <figure className="dual-profile-figure dual-profile-figure--left">
          <img
            src={maskedProfileImg}
            alt="Side profile wearing a black hoodie and Guy Fawkes-style mask facing right"
            className="dual-profile-img dual-profile-img--left"
            decoding="async"
            draggable={false}
          />
        </figure>

        <figure className="dual-profile-figure dual-profile-figure--right">
          <img
            src={unmaskedProfileImg}
            alt="Unmasked side profile wearing a black hoodie facing left"
            className="dual-profile-img dual-profile-img--right"
            decoding="async"
            draggable={false}
          />
        </figure>
      </div>

      {/* Central dual editorial text columns */}
      <div className="dual-profile-center">
        <div className="dual-profile-col dual-profile-col--left">
          <h2 ref={leftHeadingRef} className="dual-profile-heading">
            <span className="dual-heading-serif">{left.serifWord}</span>
            <span className="dual-heading-sans">{left.sansWord}</span>
          </h2>
          <p ref={leftCopyRef} className="dual-profile-copy">{left.description}</p>
          <a
            href={left.targetHref}
            className="dual-profile-mark"
            aria-label={left.ariaLabel}
          >
            <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M11.5 11.5L4.5 4.5M4.5 4.5H10M4.5 4.5V10"
                stroke="#242326"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        <div className="dual-profile-col dual-profile-col--right">
          <h2 ref={rightHeadingRef} className="dual-profile-heading">
            <span className="dual-heading-serif dual-heading-serif--wide">{right.serifWord}</span>
            <span className="dual-heading-sans">{right.sansWord}</span>
          </h2>
          <p ref={rightCopyRef} className="dual-profile-copy">{right.description}</p>
          <a
            href={right.targetHref}
            className="dual-profile-mark"
            aria-label={right.ariaLabel}
          >
            <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
                stroke="#242326"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
