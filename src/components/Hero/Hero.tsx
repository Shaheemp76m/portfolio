import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createHeroIdleAnimations, type HeroIdleController } from '../../animations/heroIdle';
import { createHeroInteractions } from '../../animations/heroInteractions';
import { createHeroIntroTimeline } from '../../animations/heroIntro';
import { createHeroPreloaderTimeline } from '../../animations/heroPreloader';
import { createHeroScrollTimeline } from '../../animations/heroScroll';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { EditorialBackdrop } from './EditorialBackdrop';
import { HeroBackground } from './HeroBackground';
import { HeroSaffronCurve } from './HeroEditorialDetails';
import { HeroPortrait } from './HeroPortrait';
import { HeroTopography } from './HeroTopography';
import { HeroTypography } from './HeroTypography';
import { PlaceholderSections } from './PlaceholderSections';
import { SignatureOverlay } from './SignatureOverlay';

/**
 * Primary Hero Composition for Shaheem's personal portfolio.
 * Scroll 0 visual stack (bottom -> top):
 *   Layer 1: #FDD500 yellow background
 *   Layer 10: Oversized black SHAHEEM typography
 *   Layer 20: Transparent foreground portrait with liquid chrome-mask hover
 *   Layer 60: Preloader / metaball intro curtain (hidden after handoff)
 *
 * Scroll choreography treats yellow background + SHAHEEM + portrait inside `.hero-photo-frame`
 * as ONE unified visual photograph over the `#262C1E` dark olive editorial environment.
 */
export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  // Structural & animation target refs
  const runwayRef = useRef<HTMLDivElement>(null);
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
  const faceHitboxRef = useRef<HTMLDivElement>(null);

  // Scroll choreography refs
  const photoCompositeRef = useRef<HTMLDivElement>(null);
  const photoFrameRef = useRef<HTMLDivElement>(null);
  const editorialBackdropRef = useRef<HTMLDivElement>(null);
  const editorialLineTopRef = useRef<HTMLDivElement>(null);
  const editorialLineBottomRef = useRef<HTMLDivElement>(null);
  const signatureWrapRef = useRef<HTMLDivElement>(null);
  const signatureStrokeRefs = useRef<(SVGPathElement | null)[]>([]);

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

  // Page-load choreography runs once per mount (preserved untouched)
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

  // Scrubbed ScrollTrigger choreography (hero -> grayscale photo -> signature -> placeholders)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      createHeroScrollTimeline(
        {
          runway: runwayRef.current,
          stage: stageRef.current,
          photoComposite: photoCompositeRef.current,
          photoFrame: photoFrameRef.current,
          editorialBackdrop: editorialBackdropRef.current,
          editorialLineTop: editorialLineTopRef.current,
          editorialLineBottom: editorialLineBottomRef.current,
          signatureWrap: signatureWrapRef.current,
          signatureStrokes: signatureStrokeRefs.current,
          faceHitbox: faceHitboxRef.current,
        },
        {
          reducedMotion: prefersReducedMotion,
          isCompactViewport,
          onScrollActiveChange: (isScrolled) => {
            if (isScrolled) {
              idleControllerRef.current?.pause();
            } else {
              idleControllerRef.current?.resume();
            }
          },
        },
      );
    }, runwayRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion, isCompactViewport]);

  // Fine-pointer parallax interactions at scroll top
  useEffect(() => {
    const cleanup = createHeroInteractions(
      {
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
    <main className="portfolio-page">
      <div ref={runwayRef} className="hero-runway">
        <section
          ref={stageRef}
          className="hero-stage"
          aria-label="Shaheem Personal Portfolio Hero"
        >
          {/* Preserved preloader & metaball intro curtain (above everything during page load) */}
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
          />

          {/* Dark editorial environment + infinite horizontal typography */}
          <EditorialBackdrop
            backdropRef={editorialBackdropRef}
            lineTopRef={editorialLineTopRef}
            lineBottomRef={editorialLineBottomRef}
          />

          {/* Unified photograph + attached lime autograph composite */}
          <div ref={photoCompositeRef} className="hero-photo-composite">
            <div ref={photoFrameRef} className="hero-photo-frame">
              <div
                ref={yellowCanvasRef}
                className="hero-canvas-reveal"
                aria-hidden="true"
              />
              <HeroTopography reducedMotion={prefersReducedMotion} />
              <div className="hero-center">
                <HeroTypography shaheemRef={shaheemRef} />
              </div>
              <HeroSaffronCurve />
              <HeroPortrait
                portraitRef={portraitRef}
                faceHitboxRef={faceHitboxRef}
                reducedMotion={prefersReducedMotion}
              />
            </div>

            <SignatureOverlay
              wrapRef={signatureWrapRef}
              strokeRefs={signatureStrokeRefs}
            />
          </div>
        </section>
      </div>

      {/* Structural placeholder sections for scroll continuity */}
      <PlaceholderSections />
    </main>
  );
}
