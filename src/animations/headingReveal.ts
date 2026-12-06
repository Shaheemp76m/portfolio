import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_ANIMATIONS } from '../config/site';

gsap.registerPlugin(ScrollTrigger);

export interface HeadingRevealOptions {
  /** Optional trigger element if different from heading element */
  triggerEl?: HTMLElement | null;
  /** Respect user reduced-motion preference */
  reducedMotion?: boolean;
  /** Override ScrollTrigger start threshold */
  start?: string;
}

/**
 * One-shot editorial heading reveal matching landonorris.com's AE() system:
 * - Triggers once when entering the viewport (`once: true, scrub: false`)
 * - Completes its timeline independently and NEVER re-hides on reverse scroll
 * - Supports both block-wipe `.climax-row` structures and standard multi-line `h2 > span` headings
 */
export function attachHeadingReveal(
  headingEl: HTMLElement | null,
  options: HeadingRevealOptions = {},
): () => void {
  if (!headingEl) return () => {};

  const cfg = SITE_ANIMATIONS.headingReveal;
  const triggerTarget = options.triggerEl ?? headingEl;
  const start = options.start ?? cfg.start;

  const climaxRows = gsap.utils.toArray<HTMLElement>('.climax-row', headingEl);
  const isReduced =
    options.reducedMotion ??
    (typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Immediately show everything when reduced-motion is preferred
  if (isReduced) {
    if (climaxRows.length > 0) {
      climaxRows.forEach((row) => {
        const text = row.querySelector<HTMLElement>('.climax-row-text');
        const blocks = row.querySelectorAll<HTMLElement>('.climax-row-block');
        if (text) gsap.set(text, { clipPath: 'none', y: 0, autoAlpha: 1 });
        gsap.set(blocks, { scaleX: 0, scaleY: 0, autoAlpha: 0 });
      });
    } else {
      gsap.set(headingEl.children, { clipPath: 'none', y: 0, autoAlpha: 1 });
    }
    return () => {};
  }

  const ctx = gsap.context(() => {
    if (climaxRows.length > 0) {
      climaxRows.forEach((row) => {
        const text = row.querySelector<HTMLElement>('.climax-row-text');
        const mainBlock = row.querySelector<HTMLElement>('.climax-row-block--main');
        const accentBlock = row.querySelector<HTMLElement>('.climax-row-block--accent');

        if (text) {
          gsap.set(text, {
            clipPath: 'inset(0% 100% 0% 0%)',
            y: 16,
            autoAlpha: 0,
          });
        }
        if (mainBlock) {
          gsap.set(mainBlock, {
            scaleY: 0,
            scaleX: 1,
            yPercent: 28,
            transformOrigin: 'left bottom',
          });
        }
        if (accentBlock) {
          gsap.set(accentBlock, {
            scaleY: 0,
            scaleX: 1,
            yPercent: 40,
            transformOrigin: 'left bottom',
          });
        }
      });

      const tl = gsap.timeline({ paused: true });

      climaxRows.forEach((row, idx) => {
        const text = row.querySelector<HTMLElement>('.climax-row-text');
        const mainBlock = row.querySelector<HTMLElement>('.climax-row-block--main');
        const accentBlock = row.querySelector<HTMLElement>('.climax-row-block--accent');
        const rowAt = idx * cfg.stagger;

        if (mainBlock) {
          tl.to(
            mainBlock,
            { scaleY: 1, yPercent: 0, duration: 0.24, ease: cfg.ease },
            rowAt,
          )
            .set(mainBlock, { transformOrigin: 'right center' }, rowAt + cfg.overlayDelay)
            .to(
              mainBlock,
              { scaleX: 0, duration: cfg.overlayDuration, ease: cfg.overlayEase },
              rowAt + cfg.overlayDelay,
            );
        }

        if (accentBlock) {
          tl.to(
            accentBlock,
            { scaleY: 1, yPercent: 0, duration: 0.24, ease: cfg.ease },
            rowAt + 0.04,
          )
            .set(accentBlock, { transformOrigin: 'right center' }, rowAt + cfg.overlayDelay + 0.04)
            .to(
              accentBlock,
              { scaleX: 0, duration: cfg.overlayDuration, ease: cfg.overlayEase },
              rowAt + cfg.overlayDelay + 0.04,
            );
        }

        if (text) {
          tl.to(
            text,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              y: 0,
              autoAlpha: 1,
              duration: cfg.duration,
              ease: cfg.ease,
              clearProps: 'clipPath,transform',
            },
            rowAt + 0.14,
          );
        }
      });

      ScrollTrigger.create({
        trigger: triggerTarget,
        start,
        end: 'bottom top',
        once: true,
        onEnter: () => tl.play(),
        onEnterBack: () => tl.play(),
        onRefresh: (self) => {
          if (self.progress > 0) tl.progress(1);
        },
      });
      return;
    }

    // Standard multi-line editorial heading reveal (e.g. #projects-heading, #feature-heading, #domains-heading, #socials-heading)
    const lines = Array.from(headingEl.children) as HTMLElement[];
    if (lines.length === 0) return;

    gsap.set(lines, {
      clipPath: 'inset(0% 100% 0% 0%)',
      y: 14,
      autoAlpha: 0,
      willChange: 'clip-path, transform, opacity',
    });

    const tl = gsap.timeline({ paused: true });
    lines.forEach((line, idx) => {
      tl.to(
        line,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          autoAlpha: 1,
          duration: cfg.duration,
          ease: cfg.ease,
          clearProps: 'clipPath,transform,willChange',
        },
        idx * cfg.stagger,
      );
    });

    ScrollTrigger.create({
      trigger: triggerTarget,
      start,
      end: 'bottom top',
      once: true,
      onEnter: () => tl.play(),
      onEnterBack: () => tl.play(),
      onRefresh: (self) => {
        if (self.progress > 0) tl.progress(1);
      },
    });
  }, headingEl);

  return () => ctx.revert();
}
