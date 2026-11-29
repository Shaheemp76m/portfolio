import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface HeroIntroRefs {
  introCurtain: HTMLDivElement | null;
  introCore: SVGSVGElement | null;
  yellowCanvas: HTMLDivElement | null;
  primaryCluster: SVGGElement | null;
  secondaryCluster: SVGGElement | null;
  accentMarks: SVGGElement | null;
  typoMeta: HTMLDivElement | null;
  lineTop: HTMLSpanElement | null;
  lineBottom: HTMLSpanElement | null;
  objectShell: HTMLDivElement | null;
  objectShadow: HTMLDivElement | null;
  objectLabel: HTMLDivElement | null;
  header: HTMLElement | null;
  footer: HTMLElement | null;
  scrollIndicator: HTMLDivElement | null;
}

export interface HeroIntroOptions {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  onComplete?: () => void;
}

/**
 * Builds the 5-stage master GSAP opening timeline:
 * 0.0–0.4s: Concentrated halftone graphic intro
 * 0.4–0.9s: Yellow canvas geometric reveal
 * 0.8–1.4s: Halftone dots expand across composition
 * 1.0–1.8s: Clipped headline lines translate into view
 * 1.5–2.3s: Orange Flipper Zero sweeps in & overlaps headline
 * 2.3–3.0s: Header, bio, and scroll indicator settle
 */
export function createHeroIntroTimeline(
  refs: HeroIntroRefs,
  { reducedMotion, isCompactViewport, onComplete }: HeroIntroOptions,
): gsap.core.Timeline | null {
  const settledTilt = isCompactViewport ? -5 : -7;

  if (reducedMotion) {
    if (refs.introCurtain) {
      gsap.set(refs.introCurtain, { autoAlpha: 0, display: 'none' });
    }
    if (refs.objectShell) {
      gsap.set(refs.objectShell, { rotation: settledTilt, opacity: 1 });
    }
    onComplete?.();
    return null;
  }

  const timeline = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      if (refs.introCurtain) {
        gsap.set(refs.introCurtain, { display: 'none' });
      }
      onComplete?.();
    },
  });

  // Initial synchronized frame before first paint
  if (refs.introCurtain) {
    gsap.set(refs.introCurtain, {
      autoAlpha: 1,
      visibility: 'visible',
    });
  }

  if (refs.introCore) {
    gsap.set(refs.introCore, {
      scale: 0.62,
      rotation: -20,
      opacity: 0.95,
      transformOrigin: '50% 50%',
    });
  }

  if (refs.yellowCanvas) {
    gsap.set(refs.yellowCanvas, {
      clipPath: 'polygon(50% 42%, 58% 50%, 50% 58%, 42% 50%)',
    });
  }

  if (refs.primaryCluster) {
    gsap.set(refs.primaryCluster, {
      x: -110,
      y: 75,
      scale: 0.56,
      rotation: -14,
      opacity: 0,
      transformOrigin: '60% 45%',
    });
  }

  if (refs.secondaryCluster) {
    gsap.set(refs.secondaryCluster, {
      x: 85,
      y: -45,
      scale: 0.65,
      opacity: 0,
      transformOrigin: '30% 70%',
    });
  }

  if (refs.accentMarks) {
    gsap.set(refs.accentMarks, {
      scale: 0.86,
      opacity: 0,
      transformOrigin: '50% 50%',
    });
  }

  if (refs.typoMeta) {
    gsap.set(refs.typoMeta, { clipPath: 'inset(0 100% 0 0)', opacity: 0 });
  }

  if (refs.lineTop) {
    gsap.set(refs.lineTop, { yPercent: 132, skewY: 3 });
  }

  if (refs.lineBottom) {
    gsap.set(refs.lineBottom, { yPercent: 132, skewY: 3 });
  }

  if (refs.objectShell) {
    gsap.set(refs.objectShell, {
      xPercent: isCompactViewport ? 36 : 54,
      yPercent: isCompactViewport ? -18 : -28,
      scale: isCompactViewport ? 0.68 : 0.54,
      rotation: -24,
      opacity: 0,
      transformOrigin: '50% 50%',
    });
  }

  if (refs.objectShadow) {
    gsap.set(refs.objectShadow, { scale: 0.55, opacity: 0 });
  }

  if (refs.objectLabel) {
    gsap.set(refs.objectLabel, { y: 10, opacity: 0 });
  }

  if (refs.header) {
    gsap.set(refs.header, { y: -16, opacity: 0 });
  }

  if (refs.footer) {
    gsap.set(refs.footer, { y: 20, opacity: 0 });
  }

  if (refs.scrollIndicator) {
    gsap.set(refs.scrollIndicator, { y: 12, opacity: 0 });
  }

  // STAGE 01 (0.0s – 0.4s): Concentrated halftone core expands diagonally
  if (refs.introCore) {
    timeline.to(
      refs.introCore,
      {
        scale: 1.32,
        rotation: 12,
        duration: 0.42,
        ease: 'power3.out',
      },
      0,
    );
  }

  // STAGE 02 (0.4s – 0.9s): Yellow canvas expands diagonally over the dark graphic stage
  if (refs.yellowCanvas) {
    timeline.to(
      refs.yellowCanvas,
      {
        clipPath: 'polygon(-15% -15%, 115% -15%, 115% 115%, -15% 115%)',
        duration: 0.58,
        ease: 'expo.inOut',
        clearProps: 'clipPath',
      },
      0.4,
    );
  }

  if (refs.introCurtain) {
    timeline.to(
      refs.introCurtain,
      {
        autoAlpha: 0,
        duration: 0.3,
        ease: 'power2.out',
      },
      0.72,
    );
  }

  // STAGE 02b (0.8s – 1.4s): Halftone dot clusters spread across the yellow canvas
  if (refs.primaryCluster) {
    timeline.to(
      refs.primaryCluster,
      {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        opacity: 1,
        duration: isCompactViewport ? 0.55 : 0.72,
        ease: 'power3.out',
      },
      0.78,
    );
  }

  if (refs.secondaryCluster) {
    timeline.to(
      refs.secondaryCluster,
      {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.65,
        ease: 'power3.out',
      },
      0.86,
    );
  }

  if (refs.accentMarks) {
    timeline.to(
      refs.accentMarks,
      {
        scale: 1,
        opacity: 1,
        duration: 0.52,
      },
      0.95,
    );
  }

  // STAGE 03 (1.0s – 1.8s): Oversized headline lines enter through clipping masks
  if (refs.typoMeta) {
    timeline.to(
      refs.typoMeta,
      {
        clipPath: 'inset(0 0% 0 0)',
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'clipPath',
      },
      0.98,
    );
  }

  if (refs.lineTop) {
    timeline.to(
      refs.lineTop,
      {
        yPercent: 0,
        skewY: 0,
        duration: isCompactViewport ? 0.58 : 0.7,
        ease: 'power4.out',
      },
      1.02,
    );
  }

  if (refs.lineBottom) {
    timeline.to(
      refs.lineBottom,
      {
        yPercent: 0,
        skewY: 0,
        duration: isCompactViewport ? 0.62 : 0.74,
        ease: 'power4.out',
      },
      1.15,
    );
  }

  // STAGE 04 (1.5s – 2.3s): Orange Flipper Zero enters and settles over typography
  if (refs.objectShell) {
    timeline.to(
      refs.objectShell,
      {
        xPercent: 0,
        yPercent: 0,
        scale: 1,
        rotation: settledTilt,
        opacity: 1,
        duration: isCompactViewport ? 0.68 : 0.84,
        ease: 'power3.out',
      },
      1.5,
    );
  }

  if (refs.objectShadow) {
    timeline.to(
      refs.objectShadow,
      {
        scale: 1,
        opacity: 1,
        duration: 0.72,
        ease: 'power2.out',
      },
      1.62,
    );
  }

  if (refs.objectLabel) {
    timeline.to(
      refs.objectLabel,
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
      },
      2.02,
    );
  }

  // STAGE 05 (2.3s – 3.0s): Editorial header, personal bio, and scroll indicator settle
  if (refs.header) {
    timeline.to(
      refs.header,
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        ease: 'power3.out',
      },
      2.22,
    );
  }

  if (refs.footer) {
    timeline.to(
      refs.footer,
      {
        y: 0,
        opacity: 1,
        duration: 0.54,
        ease: 'power3.out',
      },
      2.34,
    );
  }

  if (refs.scrollIndicator) {
    timeline.to(
      refs.scrollIndicator,
      {
        y: 0,
        opacity: 1,
        duration: 0.44,
        ease: 'power2.out',
      },
      2.52,
    );
  }

  return timeline;
}
