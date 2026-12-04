import gsap from 'gsap';

export interface HeroIdleRefs {
  portrait: HTMLElement | null;
}

export interface HeroIdleController {
  pause: () => void;
  resume: () => void;
  kill: () => void;
}

/**
 * Starts subtle idle float strictly on its own dedicated inner portrait stage element
 * when resting at the top of the page, pausing smoothly when scrolling starts.
 */
export function createHeroIdleAnimations(
  refs: HeroIdleRefs,
  isCompactViewport: boolean,
): HeroIdleController {
  const target =
    refs.portrait?.querySelector<HTMLElement>('.hero-portrait-stage') ?? refs.portrait;
  if (!target) {
    return { pause: () => {}, resume: () => {}, kill: () => {} };
  }

  const tween = gsap.to(target, {
    y: isCompactViewport ? -4 : -6,
    duration: 3.4,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });

  return {
    pause: () => {
      if (!tween.paused()) {
        tween.pause();
        gsap.to(target, { y: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      }
    },
    resume: () => {
      if (tween.paused()) {
        tween.invalidate().restart();
      }
    },
    kill: () => {
      tween.kill();
      gsap.set(target, { y: 0 });
    },
  };
}
