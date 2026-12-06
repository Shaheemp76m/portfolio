import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GITHUB_REPOS_URL } from '../../config/projects';
import { SITE_COLORS } from '../../config/site';
import { attachImageReveal } from '../../animations/imageReveal';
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

  useHeadingReveal(headingRef, { color: SITE_COLORS.indigo });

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
      const frameCleanups = frames.map((frame, idx) => {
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
        return attachImageReveal(frame, {
          color: idx % 2 === 0 ? SITE_COLORS.saffron : SITE_COLORS.indigo,
          delay: idx * 0.08,
          reducedMotion,
        });
      });

      return () => {
        frameCleanups.forEach((fn) => fn());
      };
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

      <div className="feature-inner">
        <div className="feature-grid">
          {/* Left editorial block + lower-left overlapping placeholder */}
          <div className="feature-col-left">
            <div className="feature-text-stack">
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
