import gsap from 'gsap';

export interface HeroInteractionRefs {
  stage: HTMLElement | null;
  portrait: HTMLDivElement | null;
}

export interface HeroInteractionOptions {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  isMotionPaused: boolean;
}

/**
 * Attaches subtle fine-pointer parallax interactions on desktop while resting at the top
 * of the hero. Automatically resets on scroll so the hero transforms as one locked photograph.
 */
export function createHeroInteractions(
  refs: HeroInteractionRefs,
  { reducedMotion, isCompactViewport, isMotionPaused }: HeroInteractionOptions,
): () => void {
  const supportsFinePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reducedMotion || !supportsFinePointer || isCompactViewport || isMotionPaused || !refs.stage) {
    return () => {};
  }

  const stage = refs.stage;

  const portraitX = refs.portrait
    ? gsap.quickTo(refs.portrait, 'x', { duration: 0.7, ease: 'power3.out' })
    : null;
  const portraitY = refs.portrait
    ? gsap.quickTo(refs.portrait, 'y', { duration: 0.7, ease: 'power3.out' })
    : null;

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    if (window.scrollY > 12) {
      portraitX?.(0);
      portraitY?.(0);
      return;
    }
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;

    portraitX?.(nx * 10);
    portraitY?.(ny * 7);
  };

  const resetPointer = () => {
    portraitX?.(0);
    portraitY?.(0);
  };

  stage.addEventListener('pointermove', handlePointerMove, { passive: true });
  stage.addEventListener('pointerleave', resetPointer);
  window.addEventListener('scroll', resetPointer, { passive: true });

  return () => {
    stage.removeEventListener('pointermove', handlePointerMove);
    stage.removeEventListener('pointerleave', resetPointer);
    window.removeEventListener('scroll', resetPointer);
  };
}
