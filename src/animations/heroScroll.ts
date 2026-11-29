import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface HeroScrollRefs {
  runway: HTMLElement | null;
  stage: HTMLElement | null;
  photoComposite: HTMLDivElement | null;
  photoFrame: HTMLDivElement | null;
  editorialBackdrop: HTMLDivElement | null;
  editorialLineTop: HTMLDivElement | null;
  editorialLineBottom: HTMLDivElement | null;
  aboutTeaser: HTMLDivElement | null;
  signatureWrap: HTMLDivElement | null;
  signatureStrokes: (SVGPathElement | null)[];
  faceHitbox: HTMLDivElement | null;
}

export interface HeroScrollOptions {
  reducedMotion: boolean;
  isCompactViewport: boolean;
}

/**
 * Coordinated master ScrollTrigger timeline reproducing the reference scroll choreography:
 * 0.00 -> 0.36: Full hero scales down (~40% larger presence) & desaturates into one unified
 *               grayscale photograph; Warm Ivory environment (#F4EFDF) & oversized Deep Indigo /
 *               Charcoal background typography appear behind it.
 * 0.08 -> 1.00: Oversized 2-line background typography glides smoothly right-to-left.
 * 0.36 -> 0.72: Actual SVG autograph (#D9A441) draws stroke-by-stroke centered over photograph.
 * 0.73 -> 1.00: Photograph + completed autograph & marquee rise together while opening
 *               ABOUT editorial statement enters below, leading into placeholder sections.
 */
export function createHeroScrollTimeline(
  refs: HeroScrollRefs,
  { reducedMotion, isCompactViewport }: HeroScrollOptions,
): gsap.core.Timeline | null {
  if (!refs.runway || !refs.stage) return null;

  const strokes = refs.signatureStrokes.filter(
    (s): s is SVGPathElement => s !== null,
  );
  const strokeLengths = strokes.map((stroke) => stroke.getTotalLength());

  if (reducedMotion) {
    // Immediate accessible layout when user prefers reduced motion
    if (refs.editorialBackdrop) {
      gsap.set(refs.editorialBackdrop, { opacity: 0 });
    }
    if (refs.signatureWrap) {
      gsap.set(refs.signatureWrap, { opacity: 0 });
    }
    return null;
  }

  // Synchronized initial scroll state (t = 0 preserves 100% pure yellow hero)
  if (refs.photoComposite) {
    gsap.set(refs.photoComposite, { y: 0, x: 0 });
  }

  if (refs.photoFrame) {
    gsap.set(refs.photoFrame, {
      scale: 1,
      filter: 'grayscale(0) contrast(1) brightness(1)',
      clipPath: 'inset(0% 0% 0% 0%)',
      transformOrigin: '50% 48%',
    });
  }

  if (refs.editorialBackdrop) {
    gsap.set(refs.editorialBackdrop, { autoAlpha: 0 });
  }

  if (refs.editorialLineTop) {
    gsap.set(refs.editorialLineTop, { xPercent: 8 });
  }

  if (refs.editorialLineBottom) {
    gsap.set(refs.editorialLineBottom, { xPercent: -4 });
  }

  if (refs.aboutTeaser) {
    gsap.set(refs.aboutTeaser, { y: 80, autoAlpha: 0 });
  }

  if (refs.signatureWrap) {
    gsap.set(refs.signatureWrap, { autoAlpha: 0 });
  }

  strokes.forEach((stroke, idx) => {
    const len = strokeLengths[idx];
    gsap.set(stroke, {
      autoAlpha: 0,
      strokeDasharray: len,
      strokeDashoffset: len,
    });
  });

  const scrollDistance = isCompactViewport ? 2200 : 2600;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: refs.runway,
      start: 'top top',
      end: `+=${scrollDistance}`,
      pin: refs.stage,
      pinSpacing: true,
      scrub: 0.65,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (refs.faceHitbox) {
          refs.faceHitbox.style.pointerEvents =
            self.progress > 0.025 ? 'none' : 'auto';
        }
      },
    },
  });

  // =========================================================================
  // 1. Complete Hero -> Unified Grayscale Photograph + Dark Olive Reveal (0.00 -> 0.36)
  // =========================================================================
  if (refs.editorialBackdrop) {
    tl.to(
      refs.editorialBackdrop,
      {
        autoAlpha: 1,
        duration: 0.22,
        ease: 'power1.out',
      },
      0.04,
    );
  }

  if (refs.photoFrame) {
    tl.to(
      refs.photoFrame,
      {
        scale: isCompactViewport ? 0.76 : 0.51,
        filter: 'grayscale(1) contrast(1.06) brightness(0.95)',
        clipPath: isCompactViewport
          ? 'inset(9% 0% 18% 0%)'
          : 'inset(0% 0% 0% 0%)',
        duration: 0.36,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  // =========================================================================
  // 2. Oversized Background Typography Horizontal Glide Behind Photo (0.08 -> 1.00)
  // =========================================================================
  if (refs.editorialLineTop) {
    tl.to(
      refs.editorialLineTop,
      {
        xPercent: isCompactViewport ? -44 : -34,
        duration: 0.92,
        ease: 'none',
      },
      0.08,
    );
  }

  if (refs.editorialLineBottom) {
    tl.to(
      refs.editorialLineBottom,
      {
        xPercent: isCompactViewport ? -56 : -44,
        duration: 0.92,
        ease: 'none',
      },
      0.08,
    );
  }

  // =========================================================================
  // 3. Progressive SVG Autograph Drawing Over the Photograph (0.36 -> 0.72)
  // =========================================================================
  if (refs.signatureWrap) {
    tl.set(refs.signatureWrap, { autoAlpha: 1 }, 0.355);
  }

  // Stroke timings proportional to natural handwriting flow (total window: 0.36 -> 0.72)
  const strokeWindows: [number, number][] = [
    [0.36, 0.13], // Stroke 1: leading sweep + stylized S loops
    [0.48, 0.13], // Stroke 2: cursive middle body + descender loop
    [0.60, 0.10], // Stroke 3: grand outer halo + horizontal slash
    [0.70, 0.025], // Stroke 4: signature accent dot
  ];

  strokes.forEach((stroke, idx) => {
    const [startAt, dur] = strokeWindows[idx] ?? [0.36, 0.1];
    tl.set(stroke, { autoAlpha: 1 }, startAt);
    tl.to(
      stroke,
      {
        strokeDashoffset: 0,
        duration: dur,
        ease: 'none',
      },
      startAt,
    );
  });

  // =========================================================================
  // 4. Photo + Completed Signature & Marquee Rise Upward Together + ABOUT Teaser (0.73 -> 1.00)
  // =========================================================================
  if (refs.photoComposite) {
    tl.to(
      refs.photoComposite,
      {
        y: isCompactViewport ? '-20svh' : '-25svh',
        duration: 0.27,
        ease: 'power1.inOut',
      },
      0.73,
    );
  }

  const marqueeStage = refs.editorialBackdrop?.querySelector(
    '.hero-editorial-marquee-stage',
  );
  if (marqueeStage) {
    tl.to(
      marqueeStage,
      {
        y: isCompactViewport ? '-18svh' : '-21svh',
        duration: 0.27,
        ease: 'power1.inOut',
      },
      0.73,
    );
  }

  if (refs.aboutTeaser) {
    tl.to(
      refs.aboutTeaser,
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.23,
        ease: 'power2.out',
      },
      0.76,
    );
  }

  return tl;
}
