import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_ASSETS, SITE_COLORS, SITE_CONTENT } from '../../config/site';
import { useHeadingReveal } from '../../hooks/useHeadingReveal';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import unmaskedProfileImg from '../../assets/profile/unmasked-profile.png';

gsap.registerPlugin(ScrollTrigger);

interface BezierStroke {
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  p3: [number, number];
  widthRatio: number;
}

/** Normalized calligraphic saffron mark crossing over ON */
const ON_STROKES: readonly BezierStroke[] = [
  // Primary sweeping diagonal stroke across ON from lower-left to upper-right
  {
    p0: [0.06, 0.78],
    p1: [0.28, 0.62],
    p2: [0.62, 0.24],
    p3: [0.92, 0.16],
    widthRatio: 0.036,
  },
  // Secondary expressive return loop / underline flourish
  {
    p0: [0.92, 0.16],
    p1: [0.68, 0.34],
    p2: [0.36, 0.52],
    p3: [0.18, 0.44],
    widthRatio: 0.026,
  },
  {
    p0: [0.18, 0.44],
    p1: [0.42, 0.38],
    p2: [0.74, 0.50],
    p3: [0.95, 0.42],
    widthRatio: 0.024,
  },
];

function evalCubic(b: BezierStroke, t: number): [number, number] {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return [
    uuu * b.p0[0] + 3 * uu * t * b.p1[0] + 3 * u * tt * b.p2[0] + ttt * b.p3[0],
    uuu * b.p0[1] + 3 * uu * t * b.p1[1] + 3 * u * tt * b.p2[1] + ttt * b.p3[1],
  ];
}

function drawOnCanvas(canvas: HTMLCanvasElement, progress: number) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  if (progress <= 0) return;

  ctx.strokeStyle = SITE_COLORS.saffron;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const totalSegments = ON_STROKES.length;
  const scaled = Math.min(totalSegments, Math.max(0, progress * totalSegments));
  const steps = 40;

  ON_STROKES.forEach((stroke, idx) => {
    const segProgress = Math.min(1, Math.max(0, scaled - idx));
    if (segProgress <= 0) return;

    ctx.beginPath();
    ctx.lineWidth = Math.max(2.4, rect.height * stroke.widthRatio);

    const maxStep = Math.max(1, Math.round(steps * segProgress));
    for (let s = 0; s <= maxStep; s++) {
      const t = (s / steps) * (segProgress / (maxStep / steps));
      const clampedT = Math.min(segProgress, t);
      const [nx, ny] = evalCubic(stroke, clampedT);
      const px = nx * rect.width;
      const py = ny * rect.height;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  });
}

/**
 * Two-sided opposing editorial section matching Lando Norris's ON/OFF composition:
 * CyberDeck hardware visual left, Shaheem's unmasked portrait right, bold central
 * ON SYSTEM / OFF SYSTEM typography with an animated saffron HTML canvas stroke over ON.
 */
export function DualProfileSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftHeadingRef = useRef<HTMLHeadingElement>(null);
  const leftCopyRef = useRef<HTMLParagraphElement>(null);
  const rightHeadingRef = useRef<HTMLHeadingElement>(null);
  const rightCopyRef = useRef<HTMLParagraphElement>(null);
  const onCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasProgressRef = useRef(0);
  const reducedMotion = useReducedMotion();
  const { left, right } = SITE_CONTENT.dualProfile;

  useHeadingReveal(leftHeadingRef, { direction: 'left', color: SITE_COLORS.indigo });
  useHeadingReveal(leftCopyRef, { direction: 'left', color: SITE_COLORS.saffron, delay: 0.14 });
  useHeadingReveal(rightHeadingRef, { direction: 'right', color: SITE_COLORS.saffron, delay: 0.08 });
  useHeadingReveal(rightCopyRef, { direction: 'right', color: SITE_COLORS.indigo, delay: 0.2 });

  // Dedicated animated HTML canvas stroke over ON heading
  useEffect(() => {
    const canvas = onCanvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let observer: IntersectionObserver | null = null;
    let hasPlayed = false;

    const renderCurrent = () => {
      drawOnCanvas(canvas, canvasProgressRef.current);
    };

    const ro = new ResizeObserver(renderCurrent);
    ro.observe(canvas);

    if (reducedMotion) {
      canvasProgressRef.current = 1;
      renderCurrent();
      return () => ro.disconnect();
    }

    const startDraw = () => {
      if (hasPlayed) return;
      hasPlayed = true;
      const duration = 900;
      const startTime = performance.now();

      const tick = (now: number) => {
        const raw = Math.min(1, (now - startTime) / duration);
        // Smooth cubic ease-out progressive stroke drawing
        const eased = 1 - Math.pow(1 - raw, 3);
        canvasProgressRef.current = eased;
        renderCurrent();
        if (raw < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === 'undefined') {
      canvasProgressRef.current = 1;
      renderCurrent();
      return () => ro.disconnect();
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startDraw();
          observer?.disconnect();
          observer = null;
        }
      },
      { root: null, threshold: 0.2 },
    );
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      ro.disconnect();
    };
  }, [reducedMotion]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const leftVisual = section.querySelector<HTMLElement>('.dual-profile-figure--left');
    const rightVisual = section.querySelector<HTMLElement>('.dual-profile-figure--right');

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 92%',
          end: 'bottom bottom',
          scrub: 0.85,
          refreshPriority: -1,
          invalidateOnRefresh: true,
        },
      });

      if (leftVisual) {
        tl.fromTo(
          leftVisual,
          { xPercent: -12, yPercent: 6, scale: 1.08 },
          { xPercent: 0, yPercent: 0, scale: 1, ease: 'none', duration: 1, immediateRender: true },
          0,
        );
      }

      if (rightVisual) {
        tl.fromTo(
          rightVisual,
          { xPercent: 12, yPercent: 6, scale: 1.08 },
          { xPercent: 0, yPercent: 0, scale: 1, ease: 'none', duration: 1, immediateRender: true },
          0,
        );
      }
    });

    mm.add('(max-width: 767px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          end: 'top 22%',
          scrub: 0.75,
          refreshPriority: -1,
          invalidateOnRefresh: true,
        },
      });

      if (leftVisual) {
        tl.fromTo(
          leftVisual,
          { xPercent: -18, scale: 1.12 },
          { xPercent: 0, scale: 1, ease: 'none', duration: 1, immediateRender: true },
          0,
        );
      }

      if (rightVisual) {
        tl.fromTo(
          rightVisual,
          { xPercent: 18, scale: 1.12 },
          { xPercent: 0, scale: 1, ease: 'none', duration: 1, immediateRender: true },
          0,
        );
      }
    });

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="dual-profile-section"
      id="perspectives"
      aria-label="On System and Off System"
    >
      {/* Subtle Warm Stone topographic contours */}
      <svg
        className="dual-profile-contours"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 180,-40 C 310,210 120,460 360,720 C 510,880 860,820 1120,940"
          stroke="rgba(170, 164, 151, 0.3)"
          strokeWidth="1.1"
        />
        <path
          d="M 1360,-20 C 1220,240 1390,510 1140,760 C 980,920 680,860 520,950"
          stroke="rgba(170, 164, 151, 0.3)"
          strokeWidth="1.1"
        />
        <ellipse
          cx="800"
          cy="450"
          rx="320"
          ry="210"
          transform="rotate(-12 800 450)"
          stroke="rgba(170, 164, 151, 0.24)"
          strokeWidth="1.1"
        />
      </svg>

      {/* Opposing left hardware visual & right unmasked portrait */}
      <div className="dual-profile-portraits">
        <figure className="dual-profile-figure dual-profile-figure--left">
          <img
            src={SITE_ASSETS.heroDeck}
            alt="Handheld CyberDeck hardware terminal with breadboard modules and ELRS antenna"
            className="dual-profile-img dual-profile-img--hardware"
            decoding="async"
            draggable={false}
          />
        </figure>

        <figure className="dual-profile-figure dual-profile-figure--right">
          <img
            src={unmaskedProfileImg}
            alt="Shaheem side profile wearing a black hoodie facing left"
            className="dual-profile-img dual-profile-img--right"
            decoding="async"
            draggable={false}
          />
        </figure>
      </div>

      {/* Central dual editorial text columns matching reference .otot-home-layout */}
      <div className="dual-profile-center">
        <div className="dual-profile-col dual-profile-col--left">
          <div className="dual-heading-wrap">
            <h2 ref={leftHeadingRef} className="dual-profile-heading">
              <span className="dual-heading-serif dual-heading-serif--on">
                {left.serifWord}
                <canvas
                  ref={onCanvasRef}
                  className="dual-on-canvas"
                  aria-hidden="true"
                />
              </span>
              <span className="dual-heading-sans">{left.sansWord}</span>
            </h2>
          </div>
          <p ref={leftCopyRef} className="dual-profile-copy">{left.description}</p>
          <a
            href={left.targetHref}
            className="dual-profile-mark"
            aria-label={left.ariaLabel}
          >
            <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M11.5 11.5L4.5 4.5M4.5 4.5H10M4.5 4.5V10"
                stroke="#242326"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        <div className="dual-profile-col dual-profile-col--right">
          <div className="dual-heading-wrap">
            <h2 ref={rightHeadingRef} className="dual-profile-heading">
              <span className="dual-heading-serif">{right.serifWord}</span>
              <span className="dual-heading-sans">{right.sansWord}</span>
            </h2>
          </div>
          <p ref={rightCopyRef} className="dual-profile-copy">{right.description}</p>
          <a
            href={right.targetHref}
            className="dual-profile-mark"
            aria-label={right.ariaLabel}
          >
            <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
                stroke="#242326"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
