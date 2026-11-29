import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createHeroIdleAnimations, type HeroIdleController } from '../../animations/heroIdle';
import { createHeroInteractions } from '../../animations/heroInteractions';
import { createHeroIntroTimeline } from '../../animations/heroIntro';
import { createHeroPreloaderTimeline } from '../../animations/heroPreloader';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { HeroBackground } from './HeroBackground';
import { HeroPortrait } from './HeroPortrait';
import { HeroTypography } from './HeroTypography';

/**
 * Primary Hero Composition for Shaheem's personal portfolio.
 * Exact visual stack matching result.jpg:
 *   Layer 0: Full-screen yellow background (#FFE900)
 *   Layer 2: Preloader / metaball intro curtain (fades out after handoff)
 *   Layer 10: Oversized black SHAHEEM typography
 *   Layer 20: Transparent portrait cutout in the foreground
 */
export function Hero() {
  const prefersReducedMotion = useReducedMotion();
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
          shaheemText: shaheemRef.current,
          portrait: portraitRef.current,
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
            header: null,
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
      },
      {
        reducedMotion: prefersReducedMotion,
        isCompactViewport,
        isMotionPaused: false,
      },
    );

    return cleanup;
  }, [prefersReducedMotion, isCompactViewport]);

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
        />

        <div className="hero-center">
          <HeroTypography shaheemRef={shaheemRef} />
        </div>

        <HeroPortrait
          portraitRef={portraitRef}
          reducedMotion={prefersReducedMotion}
        />
      </section>
    </main>
  );
}
