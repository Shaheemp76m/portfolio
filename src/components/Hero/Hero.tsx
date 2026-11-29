import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createHeroIdleAnimations, type HeroIdleController } from '../../animations/heroIdle';
import { createHeroInteractions } from '../../animations/heroInteractions';
import { createHeroIntroTimeline } from '../../animations/heroIntro';
import { createHeroPreloaderTimeline } from '../../animations/heroPreloader';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { FeaturedObject } from './FeaturedObject';
import { HeroBackground } from './HeroBackground';
import { HeroFooter } from './HeroFooter';
import { HeroHeader } from './HeroHeader';
import { HeroTypography } from './HeroTypography';

const TOPIC_LABELS: Record<string, string> = {
  overview: 'PERSONAL PORTFOLIO',
  lab: 'HARDWARE & SYSTEMS LAB',
  notes: 'EXPERIMENTAL ARCHIVE',
};

/**
 * Primary Hero Composition for Shaheem's personal portfolio.
 * Separates presentation markup from GSAP choreography, idle loops, and pointer tracking.
 */
export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [isMotionPaused, setIsMotionPaused] = useState(false);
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
  const gridLinesRef = useRef<HTMLDivElement>(null);
  const primaryScrollRef = useRef<SVGGElement>(null);
  const primaryClusterRef = useRef<SVGGElement>(null);
  const secondaryClusterRef = useRef<SVGGElement>(null);
  const accentMarksRef = useRef<SVGGElement>(null);

  const headerRef = useRef<HTMLElement>(null);
  const typoMetaRef = useRef<HTMLDivElement>(null);
  const lineTopRef = useRef<HTMLSpanElement>(null);
  const lineBottomRef = useRef<HTMLSpanElement>(null);
  const lineTopParallaxRef = useRef<HTMLDivElement>(null);
  const lineBottomParallaxRef = useRef<HTMLDivElement>(null);
  const flourishPathRef = useRef<SVGPathElement>(null);
  const flourishDotRef = useRef<SVGCircleElement>(null);

  const objectShellRef = useRef<HTMLDivElement>(null);
  const objectShadowRef = useRef<HTMLDivElement>(null);
  const objectIdleRef = useRef<HTMLDivElement>(null);
  const objectPointerRef = useRef<HTMLDivElement>(null);
  const objectLabelRef = useRef<HTMLDivElement>(null);

  const footerRef = useRef<HTMLElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  const idleControllerRef = useRef<HeroIdleController | null>(null);
  const isMotionPausedRef = useRef(isMotionPaused);
  isMotionPausedRef.current = isMotionPaused;
  const isCompactRef = useRef(isCompactViewport);
  isCompactRef.current = isCompactViewport;
  const effectiveReducedMotion = prefersReducedMotion || isMotionPaused;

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
          gridLines: gridLinesRef.current,
          primaryCluster: primaryClusterRef.current,
          secondaryCluster: secondaryClusterRef.current,
          accentMarks: accentMarksRef.current,
          typoMeta: typoMetaRef.current,
          lineTop: lineTopRef.current,
          lineBottom: lineBottomRef.current,
          flourishPath: flourishPathRef.current,
          flourishDot: flourishDotRef.current,
          objectShell: objectShellRef.current,
          objectShadow: objectShadowRef.current,
          objectLabel: objectLabelRef.current,
          header: headerRef.current,
          footer: footerRef.current,
          scrollIndicator: scrollIndicatorRef.current,
        },
        {
          reducedMotion: prefersReducedMotion,
          isCompactViewport: compact,
          paused: !prefersReducedMotion,
          onComplete: () => {
            if (prefersReducedMotion) return;
            const controller = createHeroIdleAnimations(
              {
                objectIdle: objectIdleRef.current,
                objectShadow: objectShadowRef.current,
                secondaryCluster: secondaryClusterRef.current,
                accentMarks: accentMarksRef.current,
              },
              compact,
            );
            if (isMotionPausedRef.current) {
              controller.pause();
            }
            idleControllerRef.current = controller;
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

  // Sync manual pause/play toggle cleanly without restarting intro timeline
  useEffect(() => {
    const controller = idleControllerRef.current;
    if (!controller) return;
    if (isMotionPaused || prefersReducedMotion) {
      controller.pause();
    } else {
      controller.resume();
    }
  }, [isMotionPaused, prefersReducedMotion]);

  // ScrollTrigger depth + fine-pointer parallax interactions
  useEffect(() => {
    const cleanup = createHeroInteractions(
      {
        runway: runwayRef.current,
        stage: stageRef.current,
        lineTopParallax: lineTopParallaxRef.current,
        lineBottomParallax: lineBottomParallaxRef.current,
        objectPointer: objectPointerRef.current,
        objectShadow: objectShadowRef.current,
        primaryScroll: primaryScrollRef.current,
        primaryCluster: primaryClusterRef.current,
        scrollIndicator: scrollIndicatorRef.current,
      },
      {
        reducedMotion: effectiveReducedMotion,
        isCompactViewport,
        isMotionPaused,
      },
    );

    return cleanup;
  }, [effectiveReducedMotion, isCompactViewport, isMotionPaused]);

  const handleToggleMotion = useCallback(() => {
    setIsMotionPaused((prev) => !prev);
  }, []);

  const handleSelectTopic = useCallback(
    (topic: string) => {
      setActiveTopic(topic);
      if (!effectiveReducedMotion && typoMetaRef.current) {
        gsap.fromTo(
          typoMetaRef.current,
          { x: -10, opacity: 0.45 },
          { x: 0, opacity: 1, duration: 0.32, ease: 'power2.out', overwrite: 'auto' },
        );
      }
    },
    [effectiveReducedMotion],
  );

  return (
    <main ref={runwayRef} className="hero-runway">
      <section
        ref={stageRef}
        className="hero-stage"
        aria-label="Shaheem Personal Portfolio Hero"
        data-motion-paused={isMotionPaused ? 'true' : 'false'}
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
          gridLinesRef={gridLinesRef}
          primaryScrollRef={primaryScrollRef}
          primaryClusterRef={primaryClusterRef}
          secondaryClusterRef={secondaryClusterRef}
          accentMarksRef={accentMarksRef}
          isCompactViewport={isCompactViewport}
        />

        <HeroHeader
          headerRef={headerRef}
          isMotionPaused={isMotionPaused}
          onToggleMotion={handleToggleMotion}
          activeTopic={activeTopic}
          onSelectTopic={handleSelectTopic}
        />

        <div className="hero-center">
          <HeroTypography
            metaRef={typoMetaRef}
            lineTopRef={lineTopRef}
            lineBottomRef={lineBottomRef}
            lineTopParallaxRef={lineTopParallaxRef}
            lineBottomParallaxRef={lineBottomParallaxRef}
            flourishPathRef={flourishPathRef}
            flourishDotRef={flourishDotRef}
            activeTopicLabel={TOPIC_LABELS[activeTopic] ?? TOPIC_LABELS.overview}
          />

          <FeaturedObject
            shellRef={objectShellRef}
            shadowRef={objectShadowRef}
            idleRef={objectIdleRef}
            pointerRef={objectPointerRef}
            labelRef={objectLabelRef}
          />
        </div>

        <HeroFooter
          footerRef={footerRef}
          scrollIndicatorRef={scrollIndicatorRef}
        />
      </section>

      <div className="hero-runway-end" aria-hidden="true">
        <span>SHAHEEM // HERO COMPOSITION</span>
        <span>01 — BUILT BY CURIOSITY</span>
      </div>
    </main>
  );
}
