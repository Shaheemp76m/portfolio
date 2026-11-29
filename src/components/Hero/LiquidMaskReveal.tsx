import { useEffect, useRef, type RefObject } from 'react';

export interface LiquidMaskRevealProps {
  /** Whether the user prefers reduced motion */
  reducedMotion?: boolean;
  /** Optional external ref to control hitbox interactivity during scroll transitions */
  hitboxRef?: RefObject<HTMLDivElement | null>;
}

// Natural portrait dimensions (cutout.png & with mask.png are both 1448x1086)
const PORTRAIT_W = 1448;
const PORTRAIT_H = 1086;

// Mathematically verified alignment transforming `with mask.png` onto `cutout.png`
// so pupils, eyebrows, nose bridge, mouth, chin, and ears occupy matching coordinates.
const MASK_ALIGN_SCALE = 0.92;
const MASK_ALIGN_OX = 59;
const MASK_ALIGN_OY = 8;

// Full-resolution display canvas for sharp chrome mask rendering & crisp antialiased edges
const DISPLAY_CANVAS_W = 1086;
const DISPLAY_CANVAS_H = 815;

// Normalized elliptical face interaction region (forehead -> eyes -> nose -> cheeks -> mouth -> chin)
const FACE_CENTER_X = 0.5035;
const FACE_CENTER_Y = 0.361;
const FACE_RX = 0.132;
const FACE_RY = 0.192;

// Base liquid droplet radius in DISPLAY_CANVAS_W coordinates (~106px in 1448px portrait space)
const BASE_DROPLET_RADIUS = DISPLAY_CANVAS_W * 0.074;
const NUM_BLOB_POINTS = 44;

interface LiquidState {
  active: boolean;
  targetX: number; // normalized [0..1]
  targetY: number; // normalized [0..1]
  blobX: number;
  blobY: number;
  trailX: number;
  trailY: number;
  prevTargetX: number;
  prevTargetY: number;
  velX: number;
  velY: number;
  smoothSpeed: number;
  flowAngle: number;
  rippleEnergy: number;
  revealProgress: number; // 0 (hidden) -> 1 (revealed)
  phase: number;
  rafId: number | null;
  lastTime: number;
  activeTouchId: number | null;
  imageReady: boolean;
  canvasVisible: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

/**
 * Appends a closed C1-continuous clockwise subpath around (cx, cy) onto the current path.
 * Multiple clockwise subpaths combine via Canvas nonzero winding into a single crisp union clip.
 */
function addOrganicSubpath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radii: Float32Array,
  count: number,
): void {
  const ptsX = new Float32Array(count);
  const ptsY = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    const r = Math.max(0, radii[i]);
    ptsX[i] = cx + Math.cos(theta) * r;
    ptsY[i] = cy + Math.sin(theta) * r;
  }

  const startMidX = (ptsX[count - 1] + ptsX[0]) * 0.5;
  const startMidY = (ptsY[count - 1] + ptsY[0]) * 0.5;

  ctx.moveTo(startMidX, startMidY);

  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    const midX = (ptsX[i] + ptsX[next]) * 0.5;
    const midY = (ptsY[i] + ptsY[next]) * 0.5;
    ctx.quadraticCurveTo(ptsX[i], ptsY[i], midX, midY);
  }

  ctx.closePath();
}

/**
 * Interactive cursor & touch liquid-mask reveal over Shaheem's face.
 * Keeps `shaheem-cutout.png` untouched on top when idle, and clips the precisely aligned
 * `shaheem-with-mask.png` directly through a sharp, antialiased organic liquid boundary.
 */
export function LiquidMaskReveal({
  reducedMotion = false,
  hitboxRef: externalHitboxRef,
}: LiquidMaskRevealProps) {
  const stageCanvasRef = useRef<HTMLCanvasElement>(null);
  const internalHitboxRef = useRef<HTMLDivElement>(null);
  const hitboxRef = externalHitboxRef ?? internalHitboxRef;
  const alignedMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef<LiquidState>({
    active: false,
    targetX: FACE_CENTER_X,
    targetY: FACE_CENTER_Y,
    blobX: FACE_CENTER_X,
    blobY: FACE_CENTER_Y,
    trailX: FACE_CENTER_X,
    trailY: FACE_CENTER_Y,
    prevTargetX: FACE_CENTER_X,
    prevTargetY: FACE_CENTER_Y,
    velX: 0,
    velY: 0,
    smoothSpeed: 0,
    flowAngle: 0,
    rippleEnergy: 0,
    revealProgress: 0,
    phase: 0,
    rafId: null,
    lastTime: 0,
    activeTouchId: null,
    imageReady: false,
    canvasVisible: false,
  });

  useEffect(() => {
    let disposed = false;

    // Pre-build full-resolution aligned chrome mask offscreen buffer once on load
    const alignedCanvas = document.createElement('canvas');
    alignedCanvas.width = DISPLAY_CANVAS_W;
    alignedCanvas.height = DISPLAY_CANVAS_H;
    alignedMaskCanvasRef.current = alignedCanvas;

    const maskImg = new Image();
    maskImg.decoding = 'async';
    maskImg.onload = () => {
      if (disposed) return;
      const aCtx = alignedCanvas.getContext('2d');
      if (!aCtx) return;
      const sx = DISPLAY_CANVAS_W / PORTRAIT_W;
      const sy = DISPLAY_CANVAS_H / PORTRAIT_H;
      aCtx.clearRect(0, 0, DISPLAY_CANVAS_W, DISPLAY_CANVAS_H);
      aCtx.drawImage(
        maskImg,
        MASK_ALIGN_OX * sx,
        MASK_ALIGN_OY * sy,
        PORTRAIT_W * MASK_ALIGN_SCALE * sx,
        PORTRAIT_H * MASK_ALIGN_SCALE * sy,
      );
      stateRef.current.imageReady = true;
    };
    maskImg.src = '/assets/shaheem-with-mask.png';

    const mainRadii = new Float32Array(NUM_BLOB_POINTS);

    const setCanvasVisibility = (visible: boolean) => {
      const s = stateRef.current;
      if (s.canvasVisible === visible) return;
      s.canvasVisible = visible;
      const canvas = stageCanvasRef.current;
      if (canvas) {
        canvas.style.opacity = visible ? '1' : '0';
      }
    };

    const renderFrame = (now: number) => {
      const s = stateRef.current;
      s.rafId = null;

      if (disposed) return;

      const dt = s.lastTime ? Math.min(0.05, (now - s.lastTime) / 1000) : 0.016;
      s.lastTime = now;

      // Expand on hover/drag, contract organically on exit
      const targetProgress = s.active ? 1 : 0;
      const progressRate = s.active ? 7.5 : 4.8;
      const progressFactor = 1 - Math.exp(-progressRate * dt);
      s.revealProgress += (targetProgress - s.revealProgress) * progressFactor;

      if (!s.active && s.revealProgress < 0.004) {
        s.revealProgress = 0;
        s.rippleEnergy = 0;
        s.smoothSpeed = 0;
        const canvas = stageCanvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        setCanvasVisibility(false);
        return; // Sleep completely when closed (zero idle CPU)
      }

      if (!s.imageReady) {
        s.rafId = requestAnimationFrame(renderFrame);
        return;
      }

      setCanvasVisibility(true);

      // Cursor velocity & organic inertia
      const rawVx = (s.targetX - s.prevTargetX) / Math.max(dt, 0.008);
      const rawVy = (s.targetY - s.prevTargetY) / Math.max(dt, 0.008);
      s.prevTargetX = s.targetX;
      s.prevTargetY = s.targetY;

      const velSmooth = 1 - Math.exp(-14 * dt);
      s.velX += (rawVx - s.velX) * velSmooth;
      s.velY += (rawVy - s.velY) * velSmooth;

      // Interpolate liquid center behind cursor (subtle fluid lag & smooth catch-up)
      const followRate = reducedMotion ? 22 : 12.5;
      const followFactor = 1 - Math.exp(-followRate * dt);
      s.blobX += (s.targetX - s.blobX) * followFactor;
      s.blobY += (s.targetY - s.blobY) * followFactor;

      // Secondary trailing wake center (reacts with subtle delay on direction change)
      const trailRate = reducedMotion ? 16 : 6.2;
      const trailFactor = 1 - Math.exp(-trailRate * dt);
      s.trailX += (s.blobX - s.trailX) * trailFactor;
      s.trailY += (s.blobY - s.trailY) * trailFactor;

      const lagDx = s.blobX - s.trailX;
      const lagDy = s.blobY - s.trailY;
      const lagDist = Math.hypot(lagDx, lagDy);
      const instantSpeed = Math.hypot(s.velX, s.velY);

      s.smoothSpeed +=
        (clamp(instantSpeed * 0.9 + lagDist * 14, 0, 2.2) - s.smoothSpeed) *
        (1 - Math.exp(-10 * dt));

      if (lagDist > 0.0012 || instantSpeed > 0.03) {
        const targetAngle =
          lagDist > 0.0012
            ? Math.atan2(lagDy, lagDx)
            : Math.atan2(s.velY, s.velX);
        let diff = targetAngle - s.flowAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        s.flowAngle += diff * (1 - Math.exp(-12 * dt));
      }

      // Ripples build during faster movement and settle naturally
      const targetRipple = reducedMotion ? 0 : clamp(s.smoothSpeed * 0.72, 0, 1);
      s.rippleEnergy += (targetRipple - s.rippleEnergy) * (1 - Math.exp(-7 * dt));

      s.phase += dt * (reducedMotion ? 0.6 : 2.35 + s.rippleEnergy * 3.4);

      const dCanvas = stageCanvasRef.current;
      const aCanvas = alignedMaskCanvasRef.current;
      if (!dCanvas || !aCanvas) return;

      const dCtx = dCanvas.getContext('2d');
      if (!dCtx) return;

      const eased = easeOutCubic(s.revealProgress);
      const breath = reducedMotion ? 1 : 1 + 0.032 * Math.sin(s.phase * 0.9);
      const baseR = BASE_DROPLET_RADIUS * eased * breath;

      const bx = s.blobX * DISPLAY_CANVAS_W;
      const by = s.blobY * DISPLAY_CANVAS_H;
      const lagNorm = Math.hypot(lagDx, lagDy);

      // Compute single continuous C1-smooth organic liquid perimeter (zero V-cusps, zero straight cuts)
      const trailStretch = reducedMotion
        ? 0
        : clamp(s.smoothSpeed * 0.24 + lagNorm * 3.8, 0, 0.56);
      const asym = reducedMotion ? 0.06 : 0.1 + s.rippleEnergy * 0.055;
      const ripple = reducedMotion ? 0 : 0.055 + s.rippleEnergy * 0.095;

      for (let i = 0; i < NUM_BLOB_POINTS; i++) {
        const theta = (i / NUM_BLOB_POINTS) * Math.PI * 2;
        const rel = theta - s.flowAngle;

        // Trailing droplet lobe pulls behind cursor direction smoothly without pinching
        const rearAlign = Math.cos(rel + Math.PI);
        const rearLobe =
          rearAlign > 0 ? Math.pow(rearAlign, 2.2) * trailStretch : 0;
        const lateralPinch = -0.18 * trailStretch * (Math.sin(rel) * Math.sin(rel));
        const frontBulge =
          rearAlign < 0 ? 0.08 * trailStretch * Math.abs(rearAlign) : 0;

        const organic =
          asym * Math.sin(2 * theta + s.phase * 0.85) +
          asym * 0.8 * Math.cos(3 * theta - s.phase * 1.15) +
          ripple * 0.65 * Math.sin(4 * theta + s.phase * 1.65) +
          ripple * 0.45 * Math.cos(5 * theta - s.phase * 2.2) +
          ripple * 0.3 * Math.sin(6 * theta + s.phase * 2.8);

        mainRadii[i] =
          baseR * (1 + rearLobe + lateralPinch + frontBulge + organic);
      }

      // Clip directly at full DISPLAY_CANVAS resolution for a crisp, antialiased edge (zero blur/halo)
      dCtx.clearRect(0, 0, dCanvas.width, dCanvas.height);

      if (baseR > 1.5) {
        dCtx.save();
        dCtx.beginPath();
        addOrganicSubpath(dCtx, bx, by, mainRadii, NUM_BLOB_POINTS);
        dCtx.clip();

        dCtx.drawImage(aCanvas, 0, 0, dCanvas.width, dCanvas.height);
        dCtx.restore();
      }

      s.rafId = requestAnimationFrame(renderFrame);
    };

    const ensureAnimating = () => {
      const s = stateRef.current;
      if (s.rafId === null) {
        s.lastTime = 0;
        s.rafId = requestAnimationFrame(renderFrame);
      }
    };

    const hitbox = hitboxRef.current;
    const canvas = stageCanvasRef.current;
    if (!hitbox || !canvas) return;

    const getNormalizedCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const nx = (clientX - rect.left) / rect.width;
      const ny = (clientY - rect.top) / rect.height;
      const ex = (nx - FACE_CENTER_X) / FACE_RX;
      const ey = (ny - FACE_CENTER_Y) / FACE_RY;
      return {
        nx,
        ny,
        insideEllipse: ex * ex + ey * ey <= 1.02,
      };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (stateRef.current.activeTouchId !== e.pointerId) return;
      }
      const pos = getNormalizedCoords(e.clientX, e.clientY);
      if (!pos) return;

      const s = stateRef.current;
      if (pos.insideEllipse) {
        if (!s.active) {
          s.blobX = pos.nx;
          s.blobY = pos.ny;
          s.trailX = pos.nx;
          s.trailY = pos.ny;
          s.prevTargetX = pos.nx;
          s.prevTargetY = pos.ny;
        }
        s.active = true;
        s.targetX = pos.nx;
        s.targetY = pos.ny;
        ensureAnimating();
      } else if (s.active) {
        s.active = false;
        ensureAnimating();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const pos = getNormalizedCoords(e.clientX, e.clientY);
      if (!pos || !pos.insideEllipse) return;

      const s = stateRef.current;
      s.activeTouchId = e.pointerId;
      s.blobX = pos.nx;
      s.blobY = pos.ny;
      s.trailX = pos.nx;
      s.trailY = pos.ny;
      s.prevTargetX = pos.nx;
      s.prevTargetY = pos.ny;
      s.targetX = pos.nx;
      s.targetY = pos.ny;
      s.active = true;
      try {
        hitbox.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable in synthetic tests
      }
      ensureAnimating();
    };

    const endInteraction = (e?: PointerEvent) => {
      const s = stateRef.current;
      if (e && e.pointerType === 'touch') {
        if (s.activeTouchId !== e.pointerId) return;
        s.activeTouchId = null;
        try {
          if (hitbox.hasPointerCapture(e.pointerId)) {
            hitbox.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
      }
      if (s.active) {
        s.active = false;
        ensureAnimating();
      }
    };

    const handleScroll = () => {
      const s = stateRef.current;
      if (s.active) {
        s.active = false;
        s.activeTouchId = null;
        ensureAnimating();
      }
    };

    hitbox.addEventListener('pointermove', handlePointerMove, { passive: true });
    hitbox.addEventListener('pointerdown', handlePointerDown);
    hitbox.addEventListener('pointerup', endInteraction);
    hitbox.addEventListener('pointercancel', endInteraction);
    hitbox.addEventListener('pointerleave', endInteraction);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      disposed = true;
      if (stateRef.current.rafId !== null) {
        cancelAnimationFrame(stateRef.current.rafId);
        stateRef.current.rafId = null;
      }
      hitbox.removeEventListener('pointermove', handlePointerMove);
      hitbox.removeEventListener('pointerdown', handlePointerDown);
      hitbox.removeEventListener('pointerup', endInteraction);
      hitbox.removeEventListener('pointercancel', endInteraction);
      hitbox.removeEventListener('pointerleave', endInteraction);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [reducedMotion]);

  return (
    <>
      {/* Aligned bottom masked portrait reference layer (completely hidden by default) */}
      <img
        src="/assets/shaheem-with-mask.png"
        alt=""
        aria-hidden="true"
        className="hero-portrait-masked-layer"
        draggable={false}
      />

      {/* Full-resolution Canvas 2D liquid-clip overlay compositing the sharp chrome mask */}
      <canvas
        ref={stageCanvasRef}
        width={DISPLAY_CANVAS_W}
        height={DISPLAY_CANVAS_H}
        className="hero-liquid-reveal-canvas"
        aria-hidden="true"
      />

      {/* Elliptical interaction hitbox strictly bounded to the face region */}
      <div
        ref={hitboxRef}
        className="hero-face-hitbox"
        aria-hidden="true"
      />
    </>
  );
}
