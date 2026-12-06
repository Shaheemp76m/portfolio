import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_COLORS } from '../config/site';

gsap.registerPlugin(ScrollTrigger);

export interface ImageRevealOptions {
  /** Trigger element if different from frame */
  triggerEl?: HTMLElement | null;
  /** Solid curtain color sweeping off as image reveals */
  color?: string;
  /** ScrollTrigger start threshold */
  start?: string;
  /** Delay in seconds */
  delay?: number;
  /** Respect user reduced-motion preference */
  reducedMotion?: boolean;
}

/**
 * Scroll-driven elliptical mask + color curtain reveal adapted from landonorris.com:
 * - Uncovers container via `clipPath: ellipse(120% 0% at 50% 0%) -> ellipse(120% 120% at 50% 0%)`
 * - Sweeps a solid palette curtain downward (`ellipse(120% 120% at 50% 0%) -> ellipse(120% 0% at 50% 100%)`)
 * - Gently settles inner media scale (`1.06 -> 1`) without touching outer element parallax transforms
 */
export function attachImageReveal(
  surfaceEl: HTMLElement | null,
  options: ImageRevealOptions = {},
): () => void {
  if (!surfaceEl) return () => {};

  const triggerTarget = options.triggerEl ?? surfaceEl;
  const curtainColor = options.color ?? SITE_COLORS.saffron;
  const start = options.start ?? 'top 88%';
  const delay = options.delay ?? 0;

  const isReduced =
    options.reducedMotion ??
    (typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  if (isReduced) {
    gsap.set(surfaceEl, { clipPath: 'none', autoAlpha: 1 });
    surfaceEl.querySelectorAll('.img-reveal-curtain').forEach((n) => n.remove());
    return () => {};
  }

  let curtain: HTMLDivElement | null = null;

  const ctx = gsap.context(() => {
    surfaceEl.querySelectorAll(':scope > .img-reveal-curtain').forEach((n) => n.remove());

    const pos = window.getComputedStyle(surfaceEl).position;
    if (pos === 'static') {
      surfaceEl.style.position = 'relative';
    }

    curtain = document.createElement('div');
    curtain.className = 'img-reveal-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.style.position = 'absolute';
    curtain.style.inset = '0';
    curtain.style.backgroundColor = curtainColor;
    curtain.style.pointerEvents = 'none';
    curtain.style.zIndex = '4';
    surfaceEl.appendChild(curtain);

    const innerMedia = surfaceEl.querySelector<HTMLElement>('img, .checkerboard-placeholder');

    gsap.set(surfaceEl, {
      clipPath: 'ellipse(120% 0% at 50% 0%)',
      willChange: 'clip-path',
    });
    gsap.set(curtain, {
      clipPath: 'ellipse(120% 120% at 50% 0%)',
      willChange: 'clip-path',
    });
    if (innerMedia) {
      gsap.set(innerMedia, { scale: 1.06, willChange: 'transform' });
    }

    const tl = gsap.timeline({ paused: true, delay });
    tl.to(
      surfaceEl,
      {
        clipPath: 'ellipse(120% 120% at 50% 0%)',
        duration: 0.78,
        ease: 'power2.out',
      },
      0,
    ).to(
      curtain,
      {
        clipPath: 'ellipse(120% 0% at 50% 100%)',
        duration: 0.58,
        ease: 'power2.out',
      },
      0.34,
    );

    if (innerMedia) {
      tl.to(
        innerMedia,
        {
          scale: 1,
          duration: 0.85,
          ease: 'power2.out',
        },
        0,
      );
    }

    ScrollTrigger.create({
      trigger: triggerTarget,
      start,
      end: 'bottom top',
      onEnter: () => tl.play(),
      onEnterBack: () => tl.play(),
      onLeaveBack: () => tl.reverse(),
      onRefresh: (self) => {
        if (self.progress > 0 && self.progress < 1) tl.progress(1);
      },
    });
  }, surfaceEl);

  return () => {
    ctx.revert();
    curtain?.remove();
  };
}
