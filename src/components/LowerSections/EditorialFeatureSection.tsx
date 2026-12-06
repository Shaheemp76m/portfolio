import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GITHUB_REPOS_URL } from '../../config/projects';
import { useHeadingReveal } from '../../hooks/useHeadingReveal';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { CheckerboardPlaceholder } from '../common/CheckerboardPlaceholder';

gsap.registerPlugin(ScrollTrigger);

/**
 * Asymmetric Warm Ivory editorial feature section following #projects:
 * opens with a scroll-scrubbed elliptical dark visor transition (`.feature-top-visor`),
 * pairs bold dual-type headings with a layered 4-slot checkerboard composition
 * whose frames scrub independently at slight depth offsets.
 */
export function EditorialFeatureSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const visorRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useHeadingReveal(headingRef);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const visor = visorRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      if (visor) {
        gsap.set(visor, { clipPath: 'ellipse(70% 0% at 50% 0%)' });
        gsap.to(visor, {
          clipPath: 'ellipse(70% 100% at 50% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: visor,
            start: 'top bottom',
            end: 'bottom center',
            scrub: true,
            invalidateOnRefresh: true,
            refreshPriority: -2,
          },
        });
      }

      const frames = gsap.utils.toArray<HTMLElement>('[data-feature-frame]', section);
      const travels = [-36, -64, -28, -52];
      frames.forEach((frame, idx) => {
        gsap.fromTo(
          frame,
          { y: 18 },
          {
            y: travels[idx % travels.length],
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
              refreshPriority: -2,
            },
          },
        );
      });

      const textGroup = section.querySelector<HTMLElement>('.feature-text-stack');
      if (textGroup) {
        gsap.from(textGroup.children, {
          y: 26,
          opacity: 0,
          duration: 0.68,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: textGroup,
            start: 'top 84%',
            once: true,
            refreshPriority: -2,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="featured"
      className="feature-section"
      aria-labelledby="feature-heading"
    >
      {/* Elliptical visor transition from #111112 Projects into Warm Ivory */}
      <div ref={visorRef} className="feature-top-visor" aria-hidden="true" />

      {/* Subtle Warm Stone topographic contours matching portfolio surfaces */}
      <svg
        className="feature-contours"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M -60,260 C 260,120 460,440 780,290 C 1090,145 1340,380 1660,240"
          stroke="rgba(170, 164, 151, 0.34)"
          strokeWidth="1.15"
        />
        <ellipse
          cx="520"
          cy="520"
          rx="290"
          ry="190"
          transform="rotate(-14 520 520)"
          stroke="rgba(170, 164, 151, 0.28)"
          strokeWidth="1.1"
        />
        <path
          d="M 180,860 C 440,620 790,740 1080,520 C 1280,370 1480,540 1660,490"
          stroke="rgba(170, 164, 151, 0.26)"
          strokeWidth="1.1"
        />
      </svg>

      <div className="feature-inner">
        <div className="feature-grid">
          {/* Left editorial block + lower-left overlapping placeholder */}
          <div className="feature-col-left">
            <div className="feature-text-stack">
              <div className="feature-eyebrow-row">
                <span className="feature-eyebrow-dot" aria-hidden="true" />
                <span className="feature-eyebrow">SYSTEMS &amp; CRAFT</span>
              </div>

              <h2 ref={headingRef} id="feature-heading" className="feature-heading">
                <span className="feature-heading-sans">SYSTEMS</span>
                <span className="feature-heading-sans">FIRST</span>
                <span className="feature-heading-serif">ENGINEERING</span>
              </h2>

              <p className="feature-copy">
                Exploring how operating systems, networks, and software tooling
                work beneath the surface — turning low-level curiosity into
                focused interfaces and dependable everyday workflows.
              </p>

              <a
                href={GITHUB_REPOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="feature-cta"
              >
                <span>VIEW WORK ON GITHUB</span>
                <span aria-hidden="true">&#8599;</span>
              </a>
            </div>

            <div
              data-feature-frame
              className="feature-frame feature-frame--lower-left"
            >
              <CheckerboardPlaceholder
                cellSize={20}
                label="Secondary architectural system study placeholder"
              />
            </div>
          </div>

          {/* Right asymmetric overlapping multi-frame composition */}
          <div className="feature-col-right">
            <div
              data-feature-frame
              className="feature-frame feature-frame--primary"
            >
              <CheckerboardPlaceholder
                cellSize={26}
                label="Primary feature visual placeholder"
              />
            </div>

            <div
              data-feature-frame
              className="feature-frame feature-frame--upper-right"
            >
              <CheckerboardPlaceholder
                cellSize={20}
                label="Overlapping right visual study placeholder"
              />
            </div>

            <div
              data-feature-frame
              className="feature-frame feature-frame--overlap-bottom"
            >
              <CheckerboardPlaceholder
                cellSize={18}
                label="Overlapping detail study placeholder"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
