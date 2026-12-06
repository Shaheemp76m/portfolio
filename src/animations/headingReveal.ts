import gsap from 'gsap';
import { SITE_ANIMATIONS, SITE_COLORS } from '../config/site';

export type RevealDirection = 'right' | 'left';

export interface HeadingRevealOptions {
  /** Optional element to observe if different from the text element itself */
  triggerEl?: HTMLElement | null;
  /** Respect user reduced-motion preference */
  reducedMotion?: boolean;
  /** IntersectionObserver rootMargin (default triggers only as element approaches visible area) */
  rootMargin?: string;
  /** IntersectionObserver visibility threshold */
  threshold?: number;
  /** Direction the color block sweeps across ('right' = left-to-right uncover, 'left' = right-to-left) */
  direction?: RevealDirection;
  /** Solid block color ('#d9a441' Saffron or '#2c2a63' Deep Indigo) */
  color?: string;
  /** Initial delay in seconds */
  delay?: number;
}

/**
 * One-time viewport-triggered editorial block-wipe text reveal:
 * - Uses native `IntersectionObserver` on each individual text element (`observer.disconnect()` after reveal)
 * - Runs GSAP block-wipe timeline independently of scroll speed and stays permanently visible once revealed
 * - Never replays or re-hides on reverse scroll
 * - Respects `prefers-reduced-motion: reduce` with immediate static visibility
 */
export function attachHeadingReveal(
  headingEl: HTMLElement | null,
  options: HeadingRevealOptions = {},
): () => void {
  if (!headingEl) return () => {};

  const cfg = SITE_ANIMATIONS.headingReveal;
  const observeTarget = options.triggerEl ?? headingEl;
  const rootMargin = options.rootMargin ?? '0px 0px -8% 0px';
  const threshold = options.threshold ?? 0.12;
  const dir: RevealDirection = options.direction ?? 'right';
  const blockColor = options.color ?? SITE_COLORS.saffron;
  const delay = options.delay ?? 0;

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
      const units = headingEl.children.length > 0 ? Array.from(headingEl.children) : [headingEl];
      gsap.set(units, { clipPath: 'none', y: 0, autoAlpha: 1 });
      headingEl.querySelectorAll('.high-line-reveal').forEach((el) => el.remove());
    }
    return () => {};
  }

  const createdBlocks: HTMLElement[] = [];
  let observer: IntersectionObserver | null = null;
  let hasRevealed = false;

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ paused: true, delay });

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
            },
            rowAt + 0.14,
          );
        }
      });
    } else {
      // Multi-line or single-block editorial wipe (`AE()` style with `.high-line-reveal`)
      const units =
        headingEl.children.length > 0
          ? (Array.from(headingEl.children) as HTMLElement[])
          : [headingEl];

      const hiddenClip = dir === 'right' ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)';
      const shownClip = 'inset(0% 0% 0% 0%)';
      const sweepOrigin = dir === 'right' ? 'right center' : 'left center';

      units.forEach((unit, idx) => {
        unit.querySelectorAll(':scope > .high-line-reveal').forEach((n) => n.remove());

        const currentPos = window.getComputedStyle(unit).position;
        if (currentPos === 'static') {
          unit.style.position = 'relative';
        }

        const revealBlock = document.createElement('span');
        revealBlock.className = 'high-line-reveal';
        revealBlock.setAttribute('aria-hidden', 'true');
        revealBlock.style.position = 'absolute';
        revealBlock.style.inset = '0';
        revealBlock.style.backgroundColor = blockColor;
        revealBlock.style.transformOrigin = sweepOrigin;
        revealBlock.style.pointerEvents = 'none';
        revealBlock.style.zIndex = '5';
        unit.appendChild(revealBlock);
        createdBlocks.push(revealBlock);

        gsap.set(unit, {
          clipPath: hiddenClip,
          autoAlpha: 1,
          willChange: 'clip-path',
        });
        gsap.set(revealBlock, { scaleX: 1, willChange: 'transform' });

        const lineAt = idx * cfg.stagger;
        tl.to(
          unit,
          {
            clipPath: shownClip,
            duration: cfg.duration,
            ease: cfg.ease,
          },
          lineAt,
        ).to(
          revealBlock,
          {
            scaleX: 0,
            duration: cfg.overlayDuration,
            ease: cfg.overlayEase,
          },
          lineAt + cfg.duration * 0.5,
        );
      });
    }

    if (typeof IntersectionObserver === 'undefined') {
      tl.progress(1);
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (hasRevealed) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            hasRevealed = true;
            tl.play();
            observer?.unobserve(observeTarget);
            observer?.disconnect();
            observer = null;
            break;
          }
        }
      },
      { root: null, rootMargin, threshold },
    );

    observer.observe(observeTarget);
  }, headingEl);

  return () => {
    observer?.disconnect();
    observer = null;
    ctx.revert();
    createdBlocks.forEach((b) => b.remove());
  };
}
