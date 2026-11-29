import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface HeroInteractionRefs {
  runway: HTMLElement | null;
  stage: HTMLElement | null;
  lineTopParallax: HTMLDivElement | null;
  lineBottomParallax: HTMLDivElement | null;
  objectPointer: HTMLDivElement | null;
  objectShadow: HTMLDivElement | null;
  primaryScroll: SVGGElement | null;
  primaryCluster: SVGGElement | null;
  scrollIndicator: HTMLDivElement | null;
}

export interface HeroInteractionOptions {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  isMotionPaused: boolean;
}

/**
 * Attaches ScrollTrigger depth choreography across the hero runway
 * and fine-pointer parallax interactions on desktop devices.
 */
export function createHeroInteractions(
  refs: HeroInteractionRefs,
  { reducedMotion, isCompactViewport, isMotionPaused }: HeroInteractionOptions,
): () => void {
  if (reducedMotion) {
    return () => {};
  }

  const triggers: ScrollTrigger[] = [];
  const tweens: gsap.core.Tween[] = [];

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

    if (refs.lineTopParallax) {
      scrollTl.to(
        refs.lineTopParallax,
        {
          x: isCompactViewport ? -14 : -42,
          ease: 'none',
        },
        0,
      );
    }

    if (refs.lineBottomParallax) {
      scrollTl.to(
        refs.lineBottomParallax,
        {
          x: isCompactViewport ? 16 : 48,
          ease: 'none',
        },
        0,
      );
    }

    if (refs.primaryScroll) {
      scrollTl.to(
        refs.primaryScroll,
        {
          y: isCompactViewport ? -20 : -46,
          x: isCompactViewport ? 10 : 24,
          ease: 'none',
        },
        0,
      );
    }

    if (refs.objectPointer) {
      scrollTl.to(
        refs.objectPointer,
        {
          y: isCompactViewport ? -18 : -34,
          rotation: isCompactViewport ? 1.5 : 3.5,
          ease: 'none',
        },
        0,
      );
    }

    if (refs.scrollIndicator) {
      scrollTl.to(
        refs.scrollIndicator,
        {
          opacity: 0.25,
          y: 10,
          ease: 'none',
        },
        0,
      );
    }
  }

  // Fine-pointer interactions only on hover-capable desktop devices
  const supportsFinePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!supportsFinePointer || isCompactViewport || isMotionPaused || !refs.stage) {
    return () => {
      tweens.forEach((t) => t.kill());
      triggers.forEach((st) => st.kill());
    };
  }

  const stage = refs.stage;
  const objX = refs.objectPointer
    ? gsap.quickTo(refs.objectPointer, 'x', { duration: 0.55, ease: 'power3.out' })
    : null;
  const objY = refs.objectPointer
    ? gsap.quickTo(refs.objectPointer, 'y', { duration: 0.55, ease: 'power3.out' })
    : null;
  const objRot = refs.objectPointer
    ? gsap.quickTo(refs.objectPointer, 'rotation', { duration: 0.65, ease: 'power3.out' })
    : null;

  const shadowX = refs.objectShadow
    ? gsap.quickTo(refs.objectShadow, 'x', { duration: 0.65, ease: 'power3.out' })
    : null;
  const shadowY = refs.objectShadow
    ? gsap.quickTo(refs.objectShadow, 'y', { duration: 0.65, ease: 'power3.out' })
    : null;

  const dotsX = refs.primaryCluster
    ? gsap.quickTo(refs.primaryCluster, 'x', { duration: 0.85, ease: 'power2.out' })
    : null;
  const dotsY = refs.primaryCluster
    ? gsap.quickTo(refs.primaryCluster, 'y', { duration: 0.85, ease: 'power2.out' })
    : null;

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;

    objX?.(nx * 24);
    objY?.(ny * 18);
    objRot?.(nx * 4.2);

    // Opposite shadow offset reinforces physical floating elevation
    shadowX?.(-nx * 14);
    shadowY?.(-ny * 10);

    dotsX?.(-nx * 16);
    dotsY?.(-ny * 12);
  };

  const handlePointerLeave = () => {
    objX?.(0);
    objY?.(0);
    objRot?.(0);
    shadowX?.(0);
    shadowY?.(0);
    dotsX?.(0);
    dotsY?.(0);
  };

  stage.addEventListener('pointermove', handlePointerMove, { passive: true });
  stage.addEventListener('pointerleave', handlePointerLeave);

  return () => {
    stage.removeEventListener('pointermove', handlePointerMove);
    stage.removeEventListener('pointerleave', handlePointerLeave);
    tweens.forEach((t) => t.kill());
    triggers.forEach((st) => st.kill());
  };
}
