import gsap from 'gsap';
import { DROPLET_KEYFRAMES } from '../components/Hero/HeroBackground';

export interface HeroPreloaderRefs {
  introCurtain: HTMLDivElement | null;
  metaballGroup: SVGGElement | null;
  liquidDroplet: SVGPathElement | null;
  cyanFlood: SVGFEFloodElement | null;
  magentaFlood: SVGFEFloodElement | null;
  greenFlood: SVGFEFloodElement | null;
  particlesGroup: SVGGElement | null;
  header: HTMLElement | null;
}

export interface HeroPreloaderOptions {
  onHandoff: () => void;
}

/**
 * STAGE 1 & STAGE 2 — Independent Liquid Droplet Preloader & Seamless Split:
 * - 0.00–1.05s (Stage 1): Single pure yellow liquid ball at center (480, 270)
 *   on a solid black screen, continuously flowing & deforming like water.
 * - 1.00–1.78s (Stage 2): Droplet sprouts organic protrusions, splits via liquid
 *   metaball necks into the exact original multi-ball cluster positions, acquires
 *   cyan/magenta outlines + outer circular particles, and hands off seamlessly
 *   to the Stage 3 hero introduction timeline.
 */
export function createHeroPreloaderTimeline(
  refs: HeroPreloaderRefs,
  { onHandoff }: HeroPreloaderOptions,
): gsap.core.Timeline {
  const metaballCircles = refs.metaballGroup
    ? Array.from(refs.metaballGroup.querySelectorAll('circle'))
    : [];

  // Synchronized initial black-screen state with single centered yellow droplet
  if (refs.introCurtain) {
    gsap.set(refs.introCurtain, {
      autoAlpha: 1,
      visibility: 'visible',
      display: 'flex',
    });
  }

  if (refs.metaballGroup) {
    gsap.set(refs.metaballGroup, {
      scale: 1,
      rotation: 0,
      transformOrigin: '50% 50%',
    });
  }

  if (refs.liquidDroplet) {
    gsap.set(refs.liquidDroplet, {
      attr: { d: DROPLET_KEYFRAMES.idle0 },
      opacity: 1,
    });
  }

  // Stage 1 begins purely yellow (cyan/magenta outlines emerge in Stage 2)
  if (refs.cyanFlood) gsap.set(refs.cyanFlood, { attr: { 'flood-opacity': 0 } });
  if (refs.magentaFlood) gsap.set(refs.magentaFlood, { attr: { 'flood-opacity': 0 } });
  if (refs.greenFlood) gsap.set(refs.greenFlood, { attr: { 'flood-opacity': 0 } });

  // Multi-ball nodes start collapsed at center (480, 270) inside the droplet
  metaballCircles.forEach((circle) => {
    gsap.set(circle, { attr: { cx: 480, cy: 270, r: 0 } });
  });

  if (refs.particlesGroup) {
    gsap.set(refs.particlesGroup, {
      scale: 0.42,
      opacity: 0,
      transformOrigin: '50% 50%',
    });
  }

  // Keep header hidden during Stage 1 preloader, reveal as Stage 2 forms the cluster
  if (refs.header) {
    gsap.set(refs.header, { opacity: 0 });
  }

  const timeline = gsap.timeline({
    onComplete: () => {
      onHandoff();
    },
  });

  // =========================================================================
  // STAGE 1 (0.00–1.02s): Single yellow liquid ball continuous deformation
  // =========================================================================
  if (refs.liquidDroplet) {
    timeline
      .to(
        refs.liquidDroplet,
        {
          attr: { d: DROPLET_KEYFRAMES.flow1 },
          duration: 0.34,
          ease: 'sine.inOut',
        },
        0,
      )
      .to(
        refs.liquidDroplet,
        {
          attr: { d: DROPLET_KEYFRAMES.flow2 },
          duration: 0.34,
          ease: 'sine.inOut',
        },
        0.34,
      )
      .to(
        refs.liquidDroplet,
        {
          attr: { d: DROPLET_KEYFRAMES.flow3 },
          duration: 0.34,
          ease: 'sine.inOut',
        },
        0.68,
      );
  }

  // =========================================================================
  // STAGE 2 (1.02–1.78s): Protrusions split into the original multi-ball cluster
  // =========================================================================
  if (refs.liquidDroplet) {
    timeline
      .to(
        refs.liquidDroplet,
        {
          attr: { d: DROPLET_KEYFRAMES.protrude },
          duration: 0.28,
          ease: 'power2.inOut',
        },
        1.02,
      )
      .to(
        refs.liquidDroplet,
        {
          attr: { d: DROPLET_KEYFRAMES.collapsed },
          opacity: 0,
          duration: 0.38,
          ease: 'power2.inOut',
        },
        1.32,
      );
  }

  // Balls pull outward from (480, 270) through the metaball filter so liquid necks split naturally
  metaballCircles.forEach((circle) => {
    const targetCx = Number(circle.getAttribute('data-target-cx') ?? 480);
    const targetCy = Number(circle.getAttribute('data-target-cy') ?? 270);
    const startR = Number(circle.getAttribute('data-start-r') ?? 0);
    if (startR <= 0) {
      timeline.set(circle, { attr: { cx: targetCx, cy: targetCy, r: 0 } }, 1.72);
      return;
    }
    const dist = Math.hypot(targetCx - 480, targetCy - 270);
    const stagger = Math.min(0.14, (dist / 220) * 0.14);

    timeline.to(
      circle,
      {
        attr: { cx: targetCx, cy: targetCy, r: startR },
        duration: 0.56,
        ease: 'power2.out',
      },
      1.12 + stagger,
    );
  });

  // Cyan, magenta, and green chromatic outlines bloom around the splitting balls
  if (refs.cyanFlood) {
    timeline.to(
      refs.cyanFlood,
      { attr: { 'flood-opacity': 0.95 }, duration: 0.42, ease: 'power2.out' },
      1.18,
    );
  }
  if (refs.magentaFlood) {
    timeline.to(
      refs.magentaFlood,
      { attr: { 'flood-opacity': 0.95 }, duration: 0.42, ease: 'power2.out' },
      1.18,
    );
  }
  if (refs.greenFlood) {
    timeline.to(
      refs.greenFlood,
      { attr: { 'flood-opacity': 0.55 }, duration: 0.42, ease: 'power2.out' },
      1.2,
    );
  }

  // Surrounding circular particles emerge into Stage 3's exact starting pose
  if (refs.particlesGroup) {
    timeline.to(
      refs.particlesGroup,
      {
        scale: 0.92,
        opacity: 1,
        duration: 0.44,
        ease: 'power2.out',
      },
      1.3,
    );
  }

  if (refs.metaballGroup) {
    timeline.to(
      refs.metaballGroup,
      {
        scale: 0.9,
        duration: 0.42,
        ease: 'power2.out',
      },
      1.34,
    );
  }

  // Header fades in as the original multi-ball cluster settles for Stage 3 handoff
  if (refs.header) {
    timeline.to(
      refs.header,
      {
        opacity: 1,
        duration: 0.34,
        ease: 'power2.out',
      },
      1.38,
    );
  }

  return timeline;
}
