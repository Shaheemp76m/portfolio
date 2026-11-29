import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface HeroInteractionRefs {
  runway: HTMLElement | null;
  stage: HTMLElement | null;
  portrait: HTMLDivElement | null;
}

export interface HeroInteractionOptions {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  isMotionPaused: boolean;
}

/**
 * Attaches subtle ScrollTrigger depth and fine-pointer parallax interactions.
 */
export function createHeroInteractions(
  refs: HeroInteractionRefs,
  { reducedMotion, isCompactViewport, isMotionPaused }: HeroInteractionOptions,
): () => void {
  if (reducedMotion) {
    return () => {};
  }

  const triggers: ScrollTrigger[] = [];

  if (refs.runway) {
    const scrollTl = gsap.timeline({
      scrollTrigger: {
        trigger: refs.runway,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.75,
      },
    });

    if (scrollTl.scrollTrigger) {
      triggers.push(scrollTl.scrollTrigger);
    }

    if (refs.portrait) {
      scrollTl.to(
        refs.portrait,
        {
          y: isCompactViewport ? -18 : -36,
          ease: 'none',
        },
        0,
      );
    }
  }

  const supportsFinePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!supportsFinePointer || isCompactViewport || isMotionPaused || !refs.stage) {
    return () => {
      triggers.forEach((st) => st.kill());
    };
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
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;

    portraitX?.(nx * 12);
    portraitY?.(ny * 8);
  };

  const handlePointerLeave = () => {
    portraitX?.(0);
    portraitY?.(0);
  };

  stage.addEventListener('pointermove', handlePointerMove, { passive: true });
  stage.addEventListener('pointerleave', handlePointerLeave);

  return () => {
    stage.removeEventListener('pointermove', handlePointerMove);
    stage.removeEventListener('pointerleave', handlePointerLeave);
    triggers.forEach((st) => st.kill());
  };
}
