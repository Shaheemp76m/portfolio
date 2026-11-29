import gsap from 'gsap';

export interface HeroIdleRefs {
  portrait: HTMLDivElement | null;
}

export interface HeroIdleController {
  pause: () => void;
  resume: () => void;
  kill: () => void;
}

/**
 * Starts subtle, restrained idle motion after the entrance settles.
 */
export function createHeroIdleAnimations(
  refs: HeroIdleRefs,
  isCompactViewport: boolean,
): HeroIdleController {
  const tweens: gsap.core.Tween[] = [];

  if (refs.portrait) {
    tweens.push(
      gsap.to(refs.portrait, {
        y: isCompactViewport ? -4 : -7,
        duration: 3.4,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }),
    );
  }

  return {
    pause: () => tweens.forEach((tween) => tween.pause()),
    resume: () => tweens.forEach((tween) => tween.resume()),
    kill: () => tweens.forEach((tween) => tween.kill()),
  };
}
