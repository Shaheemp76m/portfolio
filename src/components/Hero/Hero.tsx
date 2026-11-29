import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createHeroIdleAnimations, type HeroIdleController } from '../../animations/heroIdle';
import { createHeroInteractions } from '../../animations/heroInteractions';
import { createHeroIntroTimeline } from '../../animations/heroIntro';
import { createHeroPreloaderTimeline } from '../../animations/heroPreloader';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { HeroBackground } from './HeroBackground';
import { HeroFooter } from './HeroFooter';
import { HeroHeader } from './HeroHeader';
import { HeroPortrait } from './HeroPortrait';
import { HeroTypography } from './HeroTypography';

/**
 * Primary Hero Composition for Shaheem's personal portfolio.
 * Visual stack (bottom → top):
 *   Layer 0: Yellow canvas (#FFE900)
 *   Layer 5: Halftone dot pattern
 *   Layer 8: Intro curtain (black, fades out after preloader)
 *   Layer 10: SHAHEEM headline text
 *   Layer 20: Portrait cutout (transparent PNG, in front of text)
 *   Layer 30: Header / Footer
 */
export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [activeTopic, setActiveTopic] = useState<string>('overview');
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  // Structural & animation target refs
  const runwayRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const introCurtainRef = useRef<HTMLDivElement>(null);
  const metaballGroupRef = useRef<SVGGElement>(null);
  const liquidDropletRef = useRef<SVGPathElement>(null);
  const cyanFloodRef = useRef<SVGFEFloodElement>(null);
  const magentaFloodRef = useRef<SVGFEFloodElement>(null);
  const greenFloodRef = useRef<SVGFEFloodElement>(null);
  const bandRefs = useRef<(SVGGElement | null)[]>([]);
  const particlesGroupRef = useRef<SVGGElement>(null);
  const scallopPathRef = useRef<SVGPathElement>(null);
  const yellowCanvasRef = useRef<HTMLDivElement>(null);
  const primaryScrollRef = useRef<SVGGElement>(null);
  const primaryClusterRef = useRef<SVGGElement>(null);
  const secondaryClusterRef = useRef<SVGGElement>(null);

  const headerRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  // New SHAHEEM hero refs
  const shaheemRef = useRef<HTMLHeadingElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  const idleControllerRef = useRef<HeroIdleController | null>(null);
  const isCompactRef = useRef(isCompactViewport);
  isCompactRef.current = isCompactViewport;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsCompactViewport(mediaQuery.matches);
    syncViewport();
    mediaQuery.addEventListener('change', syncViewport);
    return () => mediaQuery.removeEventListener('change', syncViewport);
  }, []);

  // Page-load choreography runs once per mount (and respects prefers-reduced-motion)
  useLayoutEffect(() => {
    idleControllerRef.current?.kill();
    idleControllerRef.current = null;
    const compact = isCompactRef.current;

    const ctx = gsap.context(() => {
      const introTl = createHeroIntroTimeline(
        {
          introCurtain: introCurtainRef.current,
          metaballGroup: metaballGroupRef.current,
          bandRefs: bandRefs.current,
          particlesGroup: particlesGroupRef.current,
          scallopPath: scallopPathRef.current,
          yellowCanvas: yellowCanvasRef.current,
          primaryCluster: primaryClusterRef.current,
          secondaryCluster: secondaryClusterRef.current,
          shaheemText: shaheemRef.current,
          portrait: portraitRef.current,
          header: headerRef.current,
          footer: footerRef.current,
        },
        {
          reducedMotion: prefersReducedMotion,
          isCompactViewport: compact,
          paused: !prefersReducedMotion,
          onComplete: () => {
            if (prefersReducedMotion) return;
            idleControllerRef.current = createHeroIdleAnimations(
              {
                portrait: portraitRef.current,
                secondaryCluster: secondaryClusterRef.current,
              },
              compact,
            );
          },
        },
      );

      if (!prefersReducedMotion && introTl) {
        createHeroPreloaderTimeline(
          {
            introCurtain: introCurtainRef.current,
            metaballGroup: metaballGroupRef.current,
            liquidDroplet: liquidDropletRef.current,
            cyanFlood: cyanFloodRef.current,
            magentaFlood: magentaFloodRef.current,
            greenFlood: greenFloodRef.current,
            particlesGroup: particlesGroupRef.current,
            header: headerRef.current,
          },
          {
            onHandoff: () => {
              introTl.play(0);
            },
          },
        );
      }
    }, stageRef);

    return () => {
      idleControllerRef.current?.kill();
      idleControllerRef.current = null;
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  // ScrollTrigger depth + fine-pointer parallax interactions
  useEffect(() => {
    const cleanup = createHeroInteractions(
      {
        runway: runwayRef.current,
        stage: stageRef.current,
        portrait: portraitRef.current,
        primaryScroll: primaryScrollRef.current,
        primaryCluster: primaryClusterRef.current,
      },
      {
        reducedMotion: prefersReducedMotion,
        isCompactViewport,
        isMotionPaused: false,
      },
    );

    return cleanup;
  }, [prefersReducedMotion, isCompactViewport]);

  const handleSelectTopic = useCallback((topic: string) => {
    setActiveTopic(topic);
  }, []);

  return (
    <main ref={runwayRef} className="hero-runway">
      <section
        ref={stageRef}
        className="hero-stage"
        aria-label="Shaheem Personal Portfolio Hero"
      >
        <HeroBackground
          introCurtainRef={introCurtainRef}
          metaballGroupRef={metaballGroupRef}
          liquidDropletRef={liquidDropletRef}
          cyanFloodRef={cyanFloodRef}
          magentaFloodRef={magentaFloodRef}
          greenFloodRef={greenFloodRef}
          bandRefs={bandRefs}
          particlesGroupRef={particlesGroupRef}
          scallopPathRef={scallopPathRef}
          yellowCanvasRef={yellowCanvasRef}
          primaryScrollRef={primaryScrollRef}
          primaryClusterRef={primaryClusterRef}
          secondaryClusterRef={secondaryClusterRef}
          isCompactViewport={isCompactViewport}
        />

        <HeroHeader
          headerRef={headerRef}
          activeTopic={activeTopic}
          onSelectTopic={handleSelectTopic}
        />

        {/* Central composition: SHAHEEM text behind portrait */}
        <div className="hero-center">
          <HeroTypography shaheemRef={shaheemRef} />
        </div>

        {/* Portrait — absolutely positioned, in front of SHAHEEM text */}
        <HeroPortrait portraitRef={portraitRef} />

        <HeroFooter footerRef={footerRef} />
      </section>
    </main>
  );
}
