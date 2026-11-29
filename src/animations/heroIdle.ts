import gsap from 'gsap';

export interface HeroIdleRefs {
  portrait: HTMLDivElement | null;
  secondaryCluster: SVGGElement | null;
}

export interface HeroIdleController {
  pause: () => void;
  resume: () => void;
  kill: () => void;
}

/**
 * Starts subtle, restrained idle motion after the entrance settles.
 * Returns imperative pause/resume/kill controls for WCAG 2.2.2 compliance.
 */
export function createHeroIdleAnimations(
  refs: HeroIdleRefs,
  isCompactViewport: boolean,
): HeroIdleController {
  const tweens: gsap.core.Tween[] = [];

  // Gentle portrait breathe — very subtle vertical float
  if (refs.portrait) {
    tweens.push(
      gsap.to(refs.portrait, {
        y: isCompactViewport ? -5 : -9,
        duration: 3.2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }),
    );
  }

  if (!isCompactViewport && refs.secondaryCluster) {
    tweens.push(
      gsap.to(refs.secondaryCluster, {
        x: 9,
        y: -7,
        duration: 5.4,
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
