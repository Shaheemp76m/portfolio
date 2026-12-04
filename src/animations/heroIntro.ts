import gsap from 'gsap';

export interface HeroIntroRefs {
  introCurtain: HTMLDivElement | null;
  progressBar: HTMLDivElement | null;
  yellowCanvas: HTMLDivElement | null;
  shaheemText: HTMLHeadingElement | null;
  portrait: HTMLDivElement | null;
}

export interface HeroIntroOptions {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  onComplete?: () => void;
}

/**
 * Minimal unobtrusive entrance timeline: fills the hairline progress bar over Warm Ivory,
 * crossfades the curtain cleanly, and settles SHAHEEM + portrait into place.
 */
export function createHeroIntroTimeline(
  refs: HeroIntroRefs,
  { reducedMotion, isCompactViewport, onComplete }: HeroIntroOptions,
): gsap.core.Timeline | null {
  if (reducedMotion) {
    if (refs.introCurtain) {
      gsap.set(refs.introCurtain, { autoAlpha: 0, display: 'none' });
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

  if (refs.introCurtain) {
    gsap.set(refs.introCurtain, {
      autoAlpha: 1,
      visibility: 'visible',
      display: 'flex',
    });
  }

  if (refs.progressBar) {
    gsap.set(refs.progressBar, {
      scaleX: 0,
      transformOrigin: 'left center',
    });
  }

  if (refs.yellowCanvas) {
    gsap.set(refs.yellowCanvas, { opacity: 1 });
  }

  if (refs.shaheemText) {
    gsap.set(refs.shaheemText, {
      yPercent: 4,
      opacity: 0,
    });
  }

  if (refs.portrait) {
    gsap.set(refs.portrait, {
      yPercent: isCompactViewport ? 6 : 8,
      opacity: 0,
    });
  }

  if (refs.progressBar) {
    timeline.to(
      refs.progressBar,
      {
        scaleX: 1,
        duration: 0.36,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  if (refs.introCurtain) {
    timeline.to(
      refs.introCurtain,
      {
        autoAlpha: 0,
        duration: 0.28,
        ease: 'power1.out',
      },
      0.32,
    );
  }

  if (refs.shaheemText) {
    timeline.to(
      refs.shaheemText,
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.5,
        ease: 'power3.out',
      },
      0.36,
    );
  }

  if (refs.portrait) {
    timeline.to(
      refs.portrait,
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.56,
        ease: 'power3.out',
      },
      0.42,
    );
  }

  return timeline;
}
