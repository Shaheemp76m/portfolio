import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  SCALLOP_PATH_FULL,
  SCALLOP_PATH_MID,
  SCALLOP_PATH_START,
} from '../components/Hero/HeroBackground';

gsap.registerPlugin(ScrollTrigger);

export interface HeroIntroRefs {
  introCurtain: HTMLDivElement | null;
  metaballGroup: SVGGElement | null;
  bandRefs: (SVGGElement | null)[];
  particlesGroup: SVGGElement | null;
  scallopPath: SVGPathElement | null;
  yellowCanvas: HTMLDivElement | null;
  primaryCluster: SVGGElement | null;
  secondaryCluster: SVGGElement | null;
  shaheemText: HTMLHeadingElement | null;
  portrait: HTMLDivElement | null;
  header: HTMLElement | null;
  footer: HTMLElement | null;
}

export interface HeroIntroOptions {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  paused?: boolean;
  onComplete?: () => void;
}

/**
 * Re-engineered frame-accurate master opening timeline matching the reference choreography:
 * 0.00–0.12s: Phase 01 — Centralized organic metaball cluster with cyan/magenta edge outlines
 * 0.12–0.32s: Phase 02 — Diagonal wavy fluid expansion & parallel yellow bands
 * 0.28–0.62s: Phase 03 — Scalloped yellow canvas merge (#FDD500) + irregular halftone dots
 * 0.30–1.20s: Phase 04 — SHAHEEM text rises + portrait slides up from below
 * 1.10–1.55s: Phase 06 — Supporting elements & final composition settle
 */
export function createHeroIntroTimeline(
  refs: HeroIntroRefs,
  { reducedMotion, isCompactViewport, paused = false, onComplete }: HeroIntroOptions,
): gsap.core.Timeline | null {
  if (reducedMotion) {
    if (refs.introCurtain) {
      gsap.set(refs.introCurtain, { autoAlpha: 0, display: 'none' });
    }
    onComplete?.();
    return null;
  }

  const timeline = gsap.timeline({
    paused,
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      if (refs.introCurtain) {
        gsap.set(refs.introCurtain, { display: 'none' });
      }
      onComplete?.();
    },
  });

  // Collect metaball circle nodes for synchronized fluid radius growth
  const metaballCircles = refs.metaballGroup
    ? Array.from(refs.metaballGroup.querySelectorAll('circle'))
    : [];

  // Synchronized initial pre-paint state
  if (refs.introCurtain) {
    gsap.set(refs.introCurtain, {
      autoAlpha: 1,
      visibility: 'visible',
    });
  }

  if (refs.yellowCanvas) {
    gsap.set(refs.yellowCanvas, { opacity: 0 });
  }

  if (refs.metaballGroup) {
    gsap.set(refs.metaballGroup, {
      scale: 0.9,
      rotation: 0,
      transformOrigin: '50% 50%',
    });
  }

  if (refs.particlesGroup) {
    gsap.set(refs.particlesGroup, {
      scale: 0.92,
      opacity: 1,
      transformOrigin: '50% 50%',
    });
  }

  if (refs.scallopPath) {
    gsap.set(refs.scallopPath, {
      attr: { d: SCALLOP_PATH_START },
      opacity: 0,
    });
  }

  // Header starts in yellow-on-black mode; when paused for preloader, keep opacity 0 until Stage 2 reveals it
  if (refs.header) {
    gsap.set(refs.header, {
      '--header-ink': '#FDD500',
      '--header-border': 'rgba(253, 213, 0, 0.72)',
      '--header-divider': 'rgba(253, 213, 0, 0.22)',
      '--header-tag-bg': 'transparent',
      '--header-tag-ink': '#FDD500',
      '--header-dark-bg': '#FDD500',
      '--header-dark-ink': '#0F0F0C',
      '--header-active-bg': '#FDD500',
      '--header-active-ink': '#0F0F0C',
      '--header-toggle-bg': 'transparent',
      '--header-toggle-ink': '#FDD500',
      ...(paused ? {} : { opacity: 1 }),
    } as gsap.TweenVars);
  }

  if (refs.primaryCluster) {
    gsap.set(refs.primaryCluster, {
      scale: 1.28,
      opacity: 0,
      transformOrigin: '50% 50%',
    });
  }

  if (refs.secondaryCluster) {
    gsap.set(refs.secondaryCluster, {
      scale: 1.24,
      opacity: 0,
      transformOrigin: '50% 50%',
    });
  }

  // SHAHEEM text — starts slightly below and invisible, rises in
  if (refs.shaheemText) {
    gsap.set(refs.shaheemText, {
      yPercent: 8,
      opacity: 0,
    });
  }

  // Portrait — starts offscreen below, slides up into position
  if (refs.portrait) {
    gsap.set(refs.portrait, {
      yPercent: isCompactViewport ? 55 : 70,
      opacity: 0,
    });
  }

  if (refs.footer) {
    gsap.set(refs.footer, { y: 20, opacity: 0 });
  }

  // =========================================================================
  // PHASE 01 (0.00–0.12s): Initial organic connected blob cluster breathes
  // =========================================================================
  if (refs.metaballGroup) {
    timeline.to(
      refs.metaballGroup,
      {
        scale: 1,
        duration: 0.12,
        ease: 'power2.out',
      },
      0,
    );
  }

  // =========================================================================
  // PHASE 02 (0.10–0.32s): Diagonal fluid expansion into parallel wavy bands
  // =========================================================================
  metaballCircles.forEach((circle) => {
    const midR = Number(circle.getAttribute('data-mid-r') ?? 12);
    timeline.to(
      circle,
      {
        attr: { r: midR },
        duration: 0.22,
        ease: 'power2.inOut',
      },
      0.1,
    );
  });

  // Offset bands diagonally so wavy ribbons visibly stretch outward
  if (refs.bandRefs[0]) {
    timeline.to(
      refs.bandRefs[0],
      { scale: 1.05, transformOrigin: '50% 50%', duration: 0.24, ease: 'power2.out' },
      0.1,
    );
  }
  if (refs.bandRefs[1]) {
    timeline.to(
      refs.bandRefs[1],
      { x: -12, y: -12, scale: 1.08, transformOrigin: '50% 50%', duration: 0.24, ease: 'power2.out' },
      0.1,
    );
  }
  if (refs.bandRefs[2]) {
    timeline.to(
      refs.bandRefs[2],
      { x: 16, y: 16, scale: 1.12, transformOrigin: '50% 50%', duration: 0.24, ease: 'power2.out' },
      0.1,
    );
  }
  if (refs.bandRefs[3]) {
    timeline.to(
      refs.bandRefs[3],
      { scale: 1.18, transformOrigin: '50% 50%', duration: 0.26, ease: 'power2.out' },
      0.12,
    );
  }

  if (refs.particlesGroup) {
    timeline.to(
      refs.particlesGroup,
      {
        scale: 1.55,
        rotation: 10,
        duration: 0.26,
        ease: 'power2.out',
      },
      0.08,
    );
    timeline.to(
      refs.particlesGroup,
      {
        opacity: 0,
        duration: 0.14,
        ease: 'power1.in',
      },
      0.26,
    );
  }

  // =========================================================================
  // PHASE 03 (0.28–0.62s): Scalloped yellow shape merge & halftone black dots
  // =========================================================================
  metaballCircles.forEach((circle) => {
    const endR = Number(circle.getAttribute('data-end-r') ?? 36);
    timeline.to(
      circle,
      {
        attr: { r: endR },
        duration: 0.24,
        ease: 'power2.in',
      },
      0.28,
    );
  });

  if (refs.metaballGroup) {
    timeline.to(
      refs.metaballGroup,
      {
        scale: 1.48,
        duration: 0.34,
        ease: 'power2.inOut',
      },
      0.28,
    );
  }

  if (refs.scallopPath) {
    timeline.set(refs.scallopPath, { opacity: 1 }, 0.26);
    timeline.to(
      refs.scallopPath,
      {
        attr: { d: SCALLOP_PATH_MID },
        duration: 0.16,
        ease: 'power2.inOut',
      },
      0.26,
    );
    timeline.to(
      refs.scallopPath,
      {
        attr: { d: SCALLOP_PATH_FULL },
        duration: 0.18,
        ease: 'power2.in',
      },
      0.42,
    );
  }

  if (refs.yellowCanvas) {
    timeline.set(refs.yellowCanvas, { opacity: 1 }, 0.52);
  }

  if (refs.introCurtain) {
    timeline.to(
      refs.introCurtain,
      {
        autoAlpha: 0,
        duration: 0.14,
        ease: 'none',
      },
      0.54,
    );
  }

  // Header seamlessly flips from yellow-on-black to black-on-yellow as yellow arrives
  if (refs.header) {
    timeline.to(
      refs.header,
      {
        '--header-ink': '#0F0F0C',
        '--header-border': '#0F0F0C',
        '--header-divider': 'rgba(15, 15, 12, 0.2)',
        '--header-tag-bg': '#FFFFFF',
        '--header-tag-ink': '#0F0F0C',
        '--header-dark-bg': '#0F0F0C',
        '--header-dark-ink': '#FDD500',
        '--header-active-bg': '#0F0F0C',
        '--header-active-ink': '#FDD500',
        '--header-toggle-bg': '#FDD500',
        '--header-toggle-ink': '#0F0F0C',
        duration: 0.24,
        ease: 'power2.out',
        clearProps:
          '--header-ink,--header-border,--header-divider,--header-tag-bg,--header-tag-ink,--header-dark-bg,--header-dark-ink,--header-active-bg,--header-active-ink,--header-toggle-bg,--header-toggle-ink',
      } as gsap.TweenVars,
      0.34,
    );
  }

  // Irregular black halftone dots & rounded-squares emerge on the yellow surface
  if (refs.primaryCluster) {
    timeline.to(
      refs.primaryCluster,
      {
        scale: 1,
        opacity: 1,
        duration: 0.34,
        ease: 'power3.out',
      },
      0.38,
    );
  }

  if (refs.secondaryCluster) {
    timeline.to(
      refs.secondaryCluster,
      {
        scale: 1,
        opacity: 1,
        duration: 0.34,
        ease: 'power3.out',
      },
      0.42,
    );
  }

  // =========================================================================
  // PHASE 04 (0.30–1.20s): SHAHEEM text rise + portrait slides up
  // =========================================================================
  if (refs.shaheemText) {
    timeline.to(
      refs.shaheemText,
      {
        yPercent: 0,
        opacity: 1,
        duration: isCompactViewport ? 0.58 : 0.68,
        ease: 'power4.out',
      },
      0.32,
    );
  }

  // Portrait rises slightly later, sliding up from below viewport
  if (refs.portrait) {
    timeline.to(
      refs.portrait,
      {
        yPercent: 0,
        opacity: 1,
        duration: isCompactViewport ? 0.72 : 0.82,
        ease: 'power3.out',
      },
      0.46,
    );
  }

  // =========================================================================
  // PHASE 06 (1.10–1.55s): Supporting elements & composition settle
  // =========================================================================
  if (refs.footer) {
    timeline.to(
      refs.footer,
      {
        y: 0,
        opacity: 1,
        duration: 0.44,
        ease: 'power3.out',
      },
      1.04,
    );
  }

  return timeline;
}
