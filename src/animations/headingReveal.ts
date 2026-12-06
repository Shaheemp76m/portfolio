import gsap from 'gsap';
import { SITE_ANIMATIONS, SITE_COLORS } from '../config/site';

export type RevealDirection = 'right' | 'left';

export interface HeadingRevealOptions {
  /** Optional element to observe if different from the text element itself */
  triggerEl?: HTMLElement | null;
  /** Respect user reduced-motion preference */
  reducedMotion?: boolean;
  /** IntersectionObserver rootMargin (default triggers right as element enters viewport) */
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

interface PendingReveal {
  observeTarget: HTMLElement;
  trigger: (instant?: boolean) => void;
}

const pendingReveals = new Set<PendingReveal>();
let listenersAttached = false;
let rafScheduled = false;

function evaluatePendingReveals() {
  rafScheduled = false;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const vw = window.innerWidth || document.documentElement.clientWidth;

  for (const item of Array.from(pendingReveals)) {
    const rect = item.observeTarget.getBoundingClientRect();
    // Skip elements still genuinely off-screen to the right (e.g. horizontal collage track)
    if (rect.left > vw * 1.02) continue;

    // Element is currently in viewport trigger band OR already scrolled past above viewport
    if (rect.bottom < 0) {
      item.trigger(true);
    } else if (rect.top <= vh * 0.96 && rect.right >= 0) {
      item.trigger(false);
    }
  }
}

function scheduleCheck() {
  if (rafScheduled || pendingReveals.size === 0) return;
  rafScheduled = true;
  requestAnimationFrame(evaluatePendingReveals);
}

function registerPending(item: PendingReveal) {
  pendingReveals.add(item);
  if (!listenersAttached && typeof window !== 'undefined') {
    listenersAttached = true;
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
  }
}

function unregisterPending(item: PendingReveal) {
  pendingReveals.delete(item);
  if (pendingReveals.size === 0 && listenersAttached && typeof window !== 'undefined') {
    listenersAttached = false;
    window.removeEventListener('scroll', scheduleCheck);
    window.removeEventListener('resize', scheduleCheck);
  }
}

/**
 * Fail-safe one-time viewport-triggered editorial block-wipe text reveal:
 * - Primary trigger: native `IntersectionObserver` per text element (`observer.disconnect()` after reveal)
 * - Secondary safety net: single shared passive scroll/resize rAF check so fast wheel flicks or
 *   anchor jumps NEVER leave text stuck hidden after passing it
 * - Completion cleanup: clears `clipPath` and removes `.high-line-reveal` overlays so revealed text stays 100% visible
 */
export function attachHeadingReveal(
  headingEl: HTMLElement | null,
  options: HeadingRevealOptions = {},
): () => void {
  if (!headingEl) return () => {};

  const cfg = SITE_ANIMATIONS.headingReveal;
  const observeTarget = options.triggerEl ?? headingEl;
  const rootMargin = options.rootMargin ?? '0px 0px -4% 0px';
  const threshold = options.threshold ?? 0.05;
  const dir: RevealDirection = options.direction ?? 'right';
  const blockColor = options.color ?? SITE_COLORS.saffron;
  const delay = options.delay ?? 0;

  const climaxRows = gsap.utils.toArray<HTMLElement>('.climax-row', headingEl);
  const isReduced =
    options.reducedMotion ??
    (typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const finalizeStatic = () => {
    if (climaxRows.length > 0) {
      climaxRows.forEach((row) => {
        const text = row.querySelector<HTMLElement>('.climax-row-text');
        const blocks = row.querySelectorAll<HTMLElement>('.climax-row-block');
        if (text) gsap.set(text, { clearProps: 'clipPath,transform,willChange', autoAlpha: 1 });
        gsap.set(blocks, { scaleX: 0, scaleY: 0, autoAlpha: 0 });
      });
    } else {
      const units = headingEl.children.length > 0 ? Array.from(headingEl.children) : [headingEl];
      gsap.set(units, { clearProps: 'clipPath,transform,willChange', autoAlpha: 1 });
      headingEl.querySelectorAll('.high-line-reveal').forEach((el) => el.remove());
    }
  };

  if (isReduced) {
    finalizeStatic();
    return () => {};
  }

  const createdBlocks: HTMLElement[] = [];
  let observer: IntersectionObserver | null = null;
  let pendingItem: PendingReveal | null = null;
  let hasRevealed = false;

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      paused: true,
      delay,
      onComplete: finalizeStatic,
    });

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

    const triggerReveal = (instant = false) => {
      if (hasRevealed) return;
      hasRevealed = true;
      if (pendingItem) unregisterPending(pendingItem);
      observer?.unobserve(observeTarget);
      observer?.disconnect();
      observer = null;
      if (instant) {
        tl.progress(1);
        finalizeStatic();
      } else {
        tl.play();
      }
    };

    pendingItem = { observeTarget, trigger: triggerReveal };
    registerPending(pendingItem);

    if (typeof IntersectionObserver === 'undefined') {
      triggerReveal(true);
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (hasRevealed) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            triggerReveal(false);
            break;
          }
        }
      },
      { root: null, rootMargin, threshold },
    );

    observer.observe(observeTarget);
    // Run one immediate check in case element is already visible or scrolled past on mount
    scheduleCheck();
  }, headingEl);

  return () => {
    if (pendingItem) unregisterPending(pendingItem);
    observer?.disconnect();
    observer = null;
    ctx.revert();
    createdBlocks.forEach((b) => b.remove());
  };
}
