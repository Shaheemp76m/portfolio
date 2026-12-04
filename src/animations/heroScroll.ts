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
  signatureWrap: HTMLDivElement | null;
  signatureStrokes: (SVGPathElement | null)[];
  faceHitbox: HTMLDivElement | null;
}

export interface HeroScrollOptions {
  reducedMotion: boolean;
  isCompactViewport: boolean;
}

/**
 * Coordinates the scroll-driven transition from the warm ivory hero into a dark charcoal
 * editorial chapter:
 *   0.00 -> 0.34: Hero chrome fades out, portrait tightens into a centered monochrome face crop,
 *                 and the full-bleed background progressively shifts to deep charcoal (#1D1E19).
 *   0.08 -> 0.98: Independent infinite horizontal typography runs seamlessly in Saffron & Ivory.
 *   0.34 -> 0.70: Saffron SVG signature progressively draws across the cropped portrait.
 *   0.72 -> 1.00: Cropped portrait, signature & marquee rise smoothly upward into the dark
 *                 #about section, where staggered saffron rectangular blocks wipe to reveal
 *                 "QUESTIONING SYSTEMS. CHALLENGING ASSUMPTIONS. BUILDING WHAT COMES NEXT."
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

  const climaxSection = document.querySelector<HTMLElement>('.editorial-climax-section');
  const climaxEmblem = climaxSection?.querySelector<HTMLElement>('.editorial-climax-emblem') ?? null;
  const climaxRows = climaxSection
    ? Array.from(climaxSection.querySelectorAll<HTMLElement>('.climax-row'))
    : [];

  if (reducedMotion) {
    if (refs.editorialBackdrop) {
      gsap.set(refs.editorialBackdrop, { autoAlpha: 0 });
    }
    if (refs.signatureWrap) {
      gsap.set(refs.signatureWrap, { autoAlpha: 0 });
    }
    if (climaxEmblem) {
      gsap.set(climaxEmblem, { autoAlpha: 1, y: 0 });
    }
    climaxRows.forEach((row) => {
      const text = row.querySelector<HTMLElement>('.climax-row-text');
      const blocks = row.querySelectorAll<HTMLElement>('.climax-row-block');
      if (text) {
        gsap.set(text, { clipPath: 'none', y: 0, autoAlpha: 1 });
      }
      gsap.set(blocks, { display: 'none' });
    });
    return null;
  }

  const isTabletViewport =
    !isCompactViewport &&
    typeof window !== 'undefined' &&
    window.innerWidth < 1024;

  const heroFadeOutTargets = refs.photoFrame
    ? Array.from(
        refs.photoFrame.querySelectorAll<HTMLElement>(
          '.hero-topography-layer, .hero-headline-wrap, .hero-saffron-curve-layer, .hero-editorial-details',
        ),
      )
    : [];
  const portraitWrap = refs.photoFrame?.querySelector<HTMLElement>('.hero-portrait-wrap') ?? null;

  // Initial scroll-0 state preserves the ivory hero completely unchanged
  if (refs.photoComposite) {
    gsap.set(refs.photoComposite, { y: 0, x: 0, autoAlpha: 1 });
  }

  if (refs.photoFrame) {
    gsap.set(refs.photoFrame, {
      scale: 1,
      filter: 'grayscale(0) contrast(1) brightness(1)',
      clipPath: 'inset(0% 0% 0% 0%)',
      transformOrigin: isCompactViewport ? '50% 60%' : '50% 49%',
    });
  }

  if (portraitWrap) {
    gsap.set(portraitWrap, {
      yPercent: 0,
      scale: 1,
      transformOrigin: '50% 42%',
    });
  }

  if (heroFadeOutTargets.length) {
    gsap.set(heroFadeOutTargets, { autoAlpha: 1 });
  }

  if (refs.editorialBackdrop) {
    gsap.set(refs.editorialBackdrop, { autoAlpha: 0 });
  }

  const marqueeStage = refs.editorialBackdrop?.querySelector<HTMLElement>(
    '.hero-editorial-marquee-stage',
  ) ?? null;
  if (marqueeStage) {
    gsap.set(marqueeStage, { y: 0, autoAlpha: 0 });
  }

  if (refs.editorialLineTop) {
    gsap.set(refs.editorialLineTop, { xPercent: 0 });
  }

  if (refs.editorialLineBottom) {
    gsap.set(refs.editorialLineBottom, { xPercent: -50 });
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

  // Independent continuous infinite horizontal marquees (paused until visible)
  const marqueeTopTween = refs.editorialLineTop
    ? gsap.to(refs.editorialLineTop, {
        xPercent: -50,
        duration: isCompactViewport ? 30 : 24,
        ease: 'none',
        repeat: -1,
        paused: true,
      })
    : null;

  const marqueeBottomTween = refs.editorialLineBottom
    ? gsap.to(refs.editorialLineBottom, {
        xPercent: 0,
        duration: isCompactViewport ? 34 : 28,
        ease: 'none',
        repeat: -1,
        paused: true,
      })
    : null;

  const syncMarqueePlayback = (active: boolean) => {
    if (active) {
      marqueeTopTween?.play();
      marqueeBottomTween?.play();
    } else {
      marqueeTopTween?.pause();
      marqueeBottomTween?.pause();
    }
  };

  const scrollDistance = isCompactViewport ? 1400 : isTabletViewport ? 2100 : 2500;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: refs.runway,
      start: 'top top',
      end: `+=${scrollDistance}`,
      pin: refs.stage,
      pinSpacing: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (refs.faceHitbox) {
          refs.faceHitbox.style.pointerEvents =
            self.progress > 0.025 ? 'none' : 'auto';
        }
        syncMarqueePlayback(self.isActive && self.progress >= 0.06 && self.progress < 0.99);
      },
      onLeave: () => syncMarqueePlayback(false),
      onLeaveBack: () => syncMarqueePlayback(false),
    },
    onKill: () => {
      marqueeTopTween?.kill();
      marqueeBottomTween?.kill();
    },
  });

  // =========================================================================
  // 1. Dark Theme Reveal + Face-Focused Crop & Monochrome Portrait Treatment (0.00 -> 0.34)
  // =========================================================================
  if (refs.editorialBackdrop) {
    tl.to(
      refs.editorialBackdrop,
      {
        autoAlpha: 1,
        duration: 0.28,
        ease: 'power1.out',
      },
      0.02,
    );
  }

  if (heroFadeOutTargets.length) {
    tl.to(
      heroFadeOutTargets,
      {
        autoAlpha: 0,
        duration: 0.14,
        ease: 'power1.out',
      },
      0,
    );
  }

  const targetClipPath = isCompactViewport
    ? 'inset(32% 14% 12% 14%)'
    : isTabletViewport
      ? 'inset(21% 21% 20% 21%)'
      : 'inset(21% 29% 21% 29%)';

  if (refs.photoFrame) {
    tl.to(
      refs.photoFrame,
      {
        scale: isCompactViewport ? 0.86 : isTabletViewport ? 0.72 : 0.78,
        filter: 'grayscale(1) contrast(1.06) brightness(0.84)',
        clipPath: targetClipPath,
        duration: 0.34,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  if (portraitWrap) {
    tl.to(
      portraitWrap,
      {
        yPercent: isCompactViewport ? -4 : -2.5,
        scale: isCompactViewport ? 1.05 : 1.06,
        duration: 0.34,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  if (isCompactViewport && refs.photoComposite) {
    tl.to(
      refs.photoComposite,
      {
        y: '-10svh',
        duration: 0.34,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  // =========================================================================
  // 2. Reveal Infinite Horizontal Editorial Typography (0.12 -> 0.26)
  // =========================================================================
  if (marqueeStage) {
    tl.to(
      marqueeStage,
      {
        autoAlpha: 1,
        duration: 0.16,
        ease: 'power1.out',
      },
      0.12,
    );
  }

  // =========================================================================
  // 3. Progressive SVG Signature Drawing Across the Cropped Portrait (0.34 -> 0.70)
  // =========================================================================
  if (refs.signatureWrap) {
    tl.set(refs.signatureWrap, { autoAlpha: 1 }, 0.335);
  }

  const strokeWindows: [number, number][] = [
    [0.34, 0.13],
    [0.46, 0.13],
    [0.58, 0.09],
    [0.67, 0.03],
  ];

  strokes.forEach((stroke, idx) => {
    const [startAt, dur] = strokeWindows[idx] ?? [0.34, 0.1];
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
  // 4. Portrait + Signature & Marquee Glide Upward Toward Climax Statement (0.72 -> 1.00)
  // =========================================================================
  if (refs.photoComposite) {
    tl.to(
      refs.photoComposite,
      {
        y: isCompactViewport ? '-64svh' : '-68svh',
        autoAlpha: 0.15,
        duration: 0.28,
        ease: 'power1.inOut',
      },
      0.72,
    );
  }

  if (marqueeStage) {
    tl.to(
      marqueeStage,
      {
        y: isCompactViewport ? '-42svh' : '-48svh',
        autoAlpha: 0,
        duration: 0.28,
        ease: 'power1.inOut',
      },
      0.72,
    );
  }

  // =========================================================================
  // 5. Final Dark Climax Statement & Saffron Geometric Block Reveal
  // =========================================================================
  if (climaxSection && climaxRows.length > 0) {
    if (climaxEmblem) {
      gsap.set(climaxEmblem, { y: 18, autoAlpha: 0 });
    }

    climaxRows.forEach((row) => {
      const text = row.querySelector<HTMLElement>('.climax-row-text');
      const mainBlock = row.querySelector<HTMLElement>('.climax-row-block--main');
      const accentBlock = row.querySelector<HTMLElement>('.climax-row-block--accent');

      if (text) {
        gsap.set(text, {
          clipPath: 'inset(0% 100% 0% 0%)',
          y: 22,
          autoAlpha: 0,
        });
      }
      if (mainBlock) {
        gsap.set(mainBlock, {
          scaleY: 0,
          scaleX: 1,
          yPercent: 34,
          transformOrigin: 'left bottom',
        });
      }
      if (accentBlock) {
        gsap.set(accentBlock, {
          scaleY: 0,
          scaleX: 1,
          yPercent: 48,
          transformOrigin: 'left bottom',
        });
      }
    });

    const climaxTl = gsap.timeline({
      scrollTrigger: {
        trigger: climaxSection,
        start: 'top 90%',
        end: isCompactViewport ? 'center 56%' : 'center 52%',
        scrub: 0.4,
        invalidateOnRefresh: true,
      },
    });

    if (climaxEmblem) {
      climaxTl.to(
        climaxEmblem,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.18,
          ease: 'power2.out',
        },
        0,
      );
    }

    climaxRows.forEach((row, idx) => {
      const text = row.querySelector<HTMLElement>('.climax-row-text');
      const mainBlock = row.querySelector<HTMLElement>('.climax-row-block--main');
      const accentBlock = row.querySelector<HTMLElement>('.climax-row-block--accent');
      const rowStart = 0.05 + idx * 0.1;

      if (mainBlock) {
        climaxTl
          .to(
            mainBlock,
            {
              scaleY: 1,
              yPercent: 0,
              duration: 0.14,
              ease: 'power2.out',
            },
            rowStart,
          )
          .set(mainBlock, { transformOrigin: 'right center' }, rowStart + 0.14)
          .to(
            mainBlock,
            {
              scaleX: 0,
              duration: 0.24,
              ease: 'power2.inOut',
            },
            rowStart + 0.14,
          );
      }

      if (accentBlock) {
        climaxTl
          .to(
            accentBlock,
            {
              scaleY: 1,
              yPercent: 0,
              duration: 0.14,
              ease: 'power2.out',
            },
            rowStart + 0.025,
          )
          .set(accentBlock, { transformOrigin: 'right center' }, rowStart + 0.165)
          .to(
            accentBlock,
            {
              scaleX: 0,
              duration: 0.24,
              ease: 'power2.inOut',
            },
            rowStart + 0.165,
          );
      }

      if (text) {
        climaxTl.to(
          text,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            autoAlpha: 1,
            duration: 0.24,
            ease: 'power2.inOut',
          },
          rowStart + 0.14,
        );
      }
    });
  }

  return tl;
}
