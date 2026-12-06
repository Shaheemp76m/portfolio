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
 * Dynamically splits a plain-text element (e.g. multi-line paragraph or metadata label)
 * into `<span class="high-reveal-line">` wrappers matching its actual rendered visual lines.
 * Preserves spaces between lines so text selection and screen readers read naturally.
 */
function splitIntoVisualLineSpans(el: HTMLElement, rawText: string): HTMLElement[] {
  const words = rawText.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const cs = window.getComputedStyle(el);
  const parsedLineHeight = parseFloat(cs.lineHeight);
  const fontSize = parseFloat(cs.fontSize) || 16;
  const approxLineHeight = Number.isFinite(parsedLineHeight) ? parsedLineHeight : fontSize * 1.25;
  const textAlign = cs.textAlign;

  // Render temporary inline word spans to measure actual visual line wrapping
  el.textContent = '';
  const wordSpans: HTMLSpanElement[] = [];
  words.forEach((word, i) => {
    if (i > 0) el.appendChild(document.createTextNode(' '));
    const span = document.createElement('span');
    span.textContent = word;
    el.appendChild(span);
    wordSpans.push(span);
  });

  const lineGroups: string[][] = [];
  let currentGroup: string[] = [];
  let currentTop: number | null = null;
  const tolerance = Math.max(4, approxLineHeight * 0.35);

  for (const span of wordSpans) {
    const top = span.getBoundingClientRect().top;
    if (currentTop === null || Math.abs(top - currentTop) <= tolerance) {
      currentGroup.push(span.textContent ?? '');
      if (currentTop === null) currentTop = top;
    } else {
      lineGroups.push(currentGroup);
      currentGroup = [span.textContent ?? ''];
      currentTop = top;
    }
  }
  if (currentGroup.length > 0) {
    lineGroups.push(currentGroup);
  }

  // Replace temporary word spans with per-line wrappers sized strictly to each line's text
  el.textContent = '';
  const isSingleLine = lineGroups.length <= 1;
  const lineWrappers: HTMLElement[] = [];

  lineGroups.forEach((group, idx) => {
    if (idx > 0) el.appendChild(document.createTextNode(' '));
    const lineSpan = document.createElement('span');
    lineSpan.className = 'high-reveal-line';
    lineSpan.textContent = group.join(' ');
    lineSpan.style.display = isSingleLine ? 'inline-block' : 'block';
    lineSpan.style.width = 'fit-content';
    lineSpan.style.maxWidth = '100%';
    lineSpan.style.position = 'relative';
    if (!isSingleLine) {
      if (textAlign === 'center') {
        lineSpan.style.marginInline = 'auto';
      } else if (textAlign === 'right' || textAlign === 'end') {
        lineSpan.style.marginLeft = 'auto';
      }
    }
    el.appendChild(lineSpan);
    lineWrappers.push(lineSpan);
  });

  return lineWrappers;
}

/**
 * Fail-safe one-time viewport-triggered editorial block-wipe text reveal:
 * - Primary trigger: native `IntersectionObserver` per text element (`observer.disconnect()` after reveal)
 * - Secondary safety net: single shared passive scroll/resize rAF check so fast wheel flicks or
 *   anchor jumps NEVER leave text stuck hidden after passing it
 * - Dynamic visual line splitting for plain-text paragraphs (with ResizeObserver re-wrap before reveal)
 * - Completion cleanup: clears `clipPath`, removes `.high-line-reveal` overlays, and restores clean text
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
  const isDynamicTextNode = climaxRows.length === 0 && headingEl.children.length === 0;
  const originalText = isDynamicTextNode ? (headingEl.textContent ?? '') : null;

  const isReduced =
    options.reducedMotion ??
    (typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let createdBlocks: HTMLElement[] = [];
  let ctx: gsap.Context | null = null;
  let tl: gsap.core.Timeline | null = null;
  let observer: IntersectionObserver | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let pendingItem: PendingReveal | null = null;
  let resizeRaf = 0;
  let hasRevealed = false;
  let isDisposed = false;
  let lastMeasuredWidth = headingEl.getBoundingClientRect().width;

  const finalizeStatic = () => {
    if (isDisposed) return;
    if (climaxRows.length > 0) {
      climaxRows.forEach((row) => {
        const text = row.querySelector<HTMLElement>('.climax-row-text');
        const blocks = row.querySelectorAll<HTMLElement>('.climax-row-block');
        if (text) gsap.set(text, { clearProps: 'clipPath,transform,willChange', autoAlpha: 1 });
        gsap.set(blocks, { scaleX: 0, scaleY: 0, autoAlpha: 0 });
      });
    } else if (isDynamicTextNode && originalText !== null) {
      createdBlocks.forEach((b) => b.remove());
      createdBlocks = [];
      headingEl.textContent = originalText;
      gsap.set(headingEl, { clearProps: 'clipPath,transform,willChange', autoAlpha: 1 });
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

  const setupTimeline = () => {
    if (isDisposed || hasRevealed) return;
    ctx?.revert();
    createdBlocks.forEach((b) => b.remove());
    createdBlocks = [];

    if (isDynamicTextNode && originalText !== null) {
      headingEl.textContent = originalText;
    }

    ctx = gsap.context(() => {
      tl = gsap.timeline({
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
            tl!.to(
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
            tl!.to(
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
            tl!.to(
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
        let units: HTMLElement[];
        if (isDynamicTextNode && originalText !== null) {
          const splitLines = splitIntoVisualLineSpans(headingEl, originalText);
          units = splitLines.length > 0 ? splitLines : [headingEl];
        } else {
          units =
            headingEl.children.length > 0
              ? (Array.from(headingEl.children) as HTMLElement[])
              : [headingEl];
        }

        // Generous vertical & edge inset prevents clipping descenders, ascenders, or punctuation
        const hiddenClip =
          dir === 'right'
            ? 'inset(-0.18em 105% -0.22em -0.06em)'
            : 'inset(-0.18em -0.06em -0.22em 105%)';
        const shownClip = 'inset(-0.18em -0.06em -0.22em -0.06em)';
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
          tl!.to(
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
    }, headingEl);
  };

  setupTimeline();

  const triggerReveal = (instant = false) => {
    if (hasRevealed || isDisposed) return;
    hasRevealed = true;
    if (pendingItem) unregisterPending(pendingItem);
    observer?.unobserve(observeTarget);
    observer?.disconnect();
    observer = null;
    resizeObserver?.disconnect();
    resizeObserver = null;
    if (resizeRaf) {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = 0;
    }
    if (instant) {
      tl?.progress(1);
      finalizeStatic();
    } else {
      tl?.play();
    }
  };

  // Recalculate visual line wrapping on responsive resize or font load while still unrevealed
  if (isDynamicTextNode && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver((entries) => {
      if (hasRevealed || isDisposed) return;
      const newWidth = entries[0]?.contentRect.width ?? headingEl.getBoundingClientRect().width;
      if (Math.abs(newWidth - lastMeasuredWidth) < 1) return;
      lastMeasuredWidth = newWidth;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        setupTimeline();
      });
    });
    resizeObserver.observe(headingEl);
  }

  if (isDynamicTextNode && typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!hasRevealed && !isDisposed) {
        setupTimeline();
      }
    });
  }

  pendingItem = { observeTarget, trigger: triggerReveal };
  registerPending(pendingItem);

  if (typeof IntersectionObserver === 'undefined') {
    triggerReveal(true);
    return () => {
      isDisposed = true;
    };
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

  return () => {
    isDisposed = true;
    if (resizeRaf) {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = 0;
    }
    if (pendingItem) unregisterPending(pendingItem);
    observer?.disconnect();
    observer = null;
    resizeObserver?.disconnect();
    resizeObserver = null;
    ctx?.revert();
    ctx = null;
    createdBlocks.forEach((b) => b.remove());
    createdBlocks = [];
    if (isDynamicTextNode && originalText !== null) {
      headingEl.textContent = originalText;
    }
  };
}
