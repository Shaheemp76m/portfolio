import { useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useHeadingReveal } from '../../hooks/useHeadingReveal';
import { DualProfileSection } from './DualProfileSection';
import { EditorialCollage } from './EditorialCollage';
import { ProjectsBannerScene } from '../Projects/ProjectsBannerScene';
import { ProjectsSection } from '../Projects/ProjectsSection';
import { EditorialFeatureSection } from '../LowerSections/EditorialFeatureSection';
import { DomainsMarqueeSection } from '../LowerSections/DomainsMarqueeSection';
import { SocialConnectSection } from '../LowerSections/SocialConnectSection';
import { PortfolioFooter } from './PortfolioFooter';

/**
 * Orchestrates all scrollable portfolio sections below the Hero with a single
 * post-font/load ScrollTrigger sort & refresh so pinned sections never shift downstream triggers.
 */
export function PlaceholderSections() {
  const climaxSectionRef = useRef<HTMLElement>(null);
  const climaxHeadingRef = useRef<HTMLHeadingElement>(null);

  useHeadingReveal(climaxHeadingRef, climaxSectionRef);
  useEffect(() => {
    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    if (document.readyState === 'complete') {
      refresh();
    } else {
      window.addEventListener('load', refresh, { once: true });
    }

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) refresh();
    });

    return () => {
      active = false;
      window.removeEventListener('load', refresh);
    };
  }, []);

  return (
    <div className="placeholders-shell" aria-label="Portfolio sections">
      {/* 01 — ABOUT: Oversized dark editorial statement with saffron block-wipe reveal */}
      <section ref={climaxSectionRef} className="editorial-climax-section" id="about">
        <div className="editorial-climax-inner">
          <div className="editorial-climax-emblem" aria-hidden="true">
            <svg
              className="editorial-climax-crest"
              viewBox="0 0 40 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M11 4L5 12L11 20M29 4L35 12L29 20"
                stroke="#AAA497"
                strokeWidth="1.5"
                strokeLinecap="square"
              />
              <circle cx="20" cy="12" r="4.5" stroke="#D9A441" strokeWidth="1.5" />
            </svg>
            <span className="editorial-climax-eyebrow">01 // PHILOSOPHY</span>
            <span className="editorial-climax-bar" />
          </div>

          <h2 ref={climaxHeadingRef} className="editorial-climax-heading">
            <span className="climax-row">
              <span className="climax-row-text">
                <span className="climax-serif-saffron">QUESTIONING</span>{' '}
                <span className="climax-sans-ivory">SYSTEMS.</span>
              </span>
              <span className="climax-row-block climax-row-block--main" aria-hidden="true" />
              <span className="climax-row-block climax-row-block--accent" aria-hidden="true" />
            </span>

            <span className="climax-row">
              <span className="climax-row-text">
                <span className="climax-sans-ivory">CHALLENGING</span>{' '}
                <span className="climax-serif-saffron">ASSUMPTIONS.</span>
              </span>
              <span className="climax-row-block climax-row-block--main" aria-hidden="true" />
              <span className="climax-row-block climax-row-block--accent" aria-hidden="true" />
            </span>

            <span className="climax-row">
              <span className="climax-row-text">
                <span className="climax-sans-ivory">BUILDING WHAT COMES</span>
              </span>
              <span className="climax-row-block climax-row-block--main" aria-hidden="true" />
              <span className="climax-row-block climax-row-block--accent" aria-hidden="true" />
            </span>

            <span className="climax-row">
              <span className="climax-row-text">
                <span className="climax-serif-saffron">NEXT.</span>
              </span>
              <span className="climax-row-block climax-row-block--main" aria-hidden="true" />
              <span className="climax-row-block climax-row-block--accent" aria-hidden="true" />
            </span>
          </h2>
        </div>
      </section>

      <EditorialCollage />
      <div className="proj-handoff-track">
        <div className="proj-handoff-sticky">
          <DualProfileSection />
        </div>
        <ProjectsBannerScene />
      </div>
      <ProjectsSection />
      <EditorialFeatureSection />
      <DomainsMarqueeSection />
      <SocialConnectSection />
      <PortfolioFooter />
    </div>
  );
}
