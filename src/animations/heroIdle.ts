import gsap from 'gsap';

export interface HeroIdleRefs {
  objectIdle: HTMLDivElement | null;
  objectShadow: HTMLDivElement | null;
  secondaryCluster: SVGGElement | null;
  accentMarks: SVGGElement | null;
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

  if (refs.objectIdle) {
    tweens.push(
      gsap.to(refs.objectIdle, {
        y: isCompactViewport ? -6 : -11,
        rotation: isCompactViewport ? 0.8 : 1.35,
        duration: 2.8,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      }),
    );
  }

  if (refs.objectShadow) {
    tweens.push(
      gsap.to(refs.objectShadow, {
        scaleX: 0.93,
        opacity: 0.72,
        duration: 2.8,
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

  if (!isCompactViewport && refs.accentMarks) {
    tweens.push(
      gsap.to(refs.accentMarks, {
        rotation: 2.5,
        duration: 7.2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        transformOrigin: '50% 50%',
      }),
    );
  }

  return {
    pause: () => tweens.forEach((tween) => tween.pause()),
    resume: () => tweens.forEach((tween) => tween.resume()),
    kill: () => tweens.forEach((tween) => tween.kill()),
  };
}
