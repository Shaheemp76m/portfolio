import { useEffect, useRef } from 'react';

export interface LiquidMaskRevealProps {
  /** Whether the user prefers reduced motion */
  reducedMotion?: boolean;
}

// Natural portrait dimensions (cutout.png & with mask.png are both 1448x1086)
const PORTRAIT_W = 1448;
const PORTRAIT_H = 1086;

// Mathematically verified alignment transforming `with mask.png` onto `cutout.png`
// so pupils, eyebrows, nose bridge, mouth, chin, and ears occupy matching coordinates.
const MASK_ALIGN_SCALE = 0.92;
const MASK_ALIGN_OX = 59;
const MASK_ALIGN_OY = 8;

// Offscreen canvas resolutions for fast 60fps compositing (zero heavy SVG/blur filters)
const DISPLAY_CANVAS_W = 1086;
const DISPLAY_CANVAS_H = 815;
const MASK_BUFFER_W = 290;
const MASK_BUFFER_H = 218;

// Normalized elliptical face interaction region (forehead -> eyes -> nose -> cheeks -> mouth -> chin)
const FACE_CENTER_X = 0.5035;
const FACE_CENTER_Y = 0.361;
const FACE_RX = 0.132;
const FACE_RY = 0.192;

// Base liquid droplet radius relative to MASK_BUFFER_W (~115px in 1448px portrait coordinates)
const BASE_DROPLET_RADIUS = MASK_BUFFER_W * 0.084;
const NUM_BLOB_POINTS = 28;
const NUM_WAKE_POINTS = 18;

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
 * Draws a closed C1-continuous spline through radial vertices around (cx, cy).
 */
function traceOrganicLoop(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radii: Float32Array,
  count: number,
  extraOffset: number,
): void {
  const ptsX = new Float32Array(count);
  const ptsY = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    const r = Math.max(0, radii[i] + extraOffset);
    ptsX[i] = cx + Math.cos(theta) * r;
    ptsY[i] = cy + Math.sin(theta) * r;
  }

  const startMidX = (ptsX[count - 1] + ptsX[0]) * 0.5;
  const startMidY = (ptsY[count - 1] + ptsY[0]) * 0.5;

  ctx.beginPath();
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
 * Keeps `shaheem-cutout.png` untouched on top when idle, and smoothly composites
 * the precisely aligned `shaheem-with-mask.png` inside an organic fluid droplet
 * as the visitor disturbs the surface across forehead, eyes, nose, cheeks, and mouth.
 */
export function LiquidMaskReveal({ reducedMotion = false }: LiquidMaskRevealProps) {
  const stageCanvasRef = useRef<HTMLCanvasElement>(null);
  const hitboxRef = useRef<HTMLDivElement>(null);
  const alignedMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskBufferCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const faceClipCanvasRef = useRef<HTMLCanvasElement | null>(null);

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

    // Pre-build reusable offscreen buffers
    const alignedCanvas = document.createElement('canvas');
    alignedCanvas.width = DISPLAY_CANVAS_W;
    alignedCanvas.height = DISPLAY_CANVAS_H;
    alignedMaskCanvasRef.current = alignedCanvas;

    const maskBuf = document.createElement('canvas');
    maskBuf.width = MASK_BUFFER_W;
    maskBuf.height = MASK_BUFFER_H;
    maskBufferCanvasRef.current = maskBuf;

    // Static soft elliptical face-clip mask so the reveal stays cleanly bounded on the head/face
    const clipBuf = document.createElement('canvas');
    clipBuf.width = MASK_BUFFER_W;
    clipBuf.height = MASK_BUFFER_H;
    const clipCtx = clipBuf.getContext('2d');
    if (clipCtx) {
      const fcx = FACE_CENTER_X * MASK_BUFFER_W;
      const fcy = FACE_CENTER_Y * MASK_BUFFER_H;
      const frx = (FACE_RX + 0.025) * MASK_BUFFER_W;
      const fry = (FACE_RY + 0.025) * MASK_BUFFER_H;
      clipCtx.save();
      clipCtx.translate(fcx, fcy);
      clipCtx.scale(frx, fry);
      const grad = clipCtx.createRadialGradient(0, 0, 0.72, 0, 0, 1.0);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      clipCtx.fillStyle = grad;
      clipCtx.beginPath();
      clipCtx.arc(0, 0, 1, 0, Math.PI * 2);
      clipCtx.fill();
      clipCtx.restore();
    }
    faceClipCanvasRef.current = clipBuf;

    // Load masked portrait and bake exact alignment transform once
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
    const wakeRadii = new Float32Array(NUM_WAKE_POINTS);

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

      s.smoothSpeed += (clamp(instantSpeed * 0.9 + lagDist * 14, 0, 2.2) - s.smoothSpeed) * (1 - Math.exp(-10 * dt));

      if (lagDist > 0.0012 || instantSpeed > 0.03) {
        const targetAngle = lagDist > 0.0012 ? Math.atan2(lagDy, lagDx) : Math.atan2(s.velY, s.velX);
        let diff = targetAngle - s.flowAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        s.flowAngle += diff * (1 - Math.exp(-12 * dt));
      }

      // Ripples build during faster movement and settle naturally
      const targetRipple = reducedMotion ? 0 : clamp(s.smoothSpeed * 0.72, 0, 1);
      s.rippleEnergy += (targetRipple - s.rippleEnergy) * (1 - Math.exp(-7 * dt));

      s.phase += dt * (reducedMotion ? 0.6 : 2.35 + s.rippleEnergy * 3.4);

      const mCanvas = maskBufferCanvasRef.current;
      const dCanvas = stageCanvasRef.current;
      const aCanvas = alignedMaskCanvasRef.current;
      const cCanvas = faceClipCanvasRef.current;
      if (!mCanvas || !dCanvas || !aCanvas) return;

      const mCtx = mCanvas.getContext('2d');
      const dCtx = dCanvas.getContext('2d');
      if (!mCtx || !dCtx) return;

      const eased = easeOutCubic(s.revealProgress);
      const breath = reducedMotion ? 1 : 1 + 0.032 * Math.sin(s.phase * 0.9);
      const baseR = BASE_DROPLET_RADIUS * eased * breath;

      const bx = s.blobX * MASK_BUFFER_W;
      const by = s.blobY * MASK_BUFFER_H;
      const tx = s.trailX * MASK_BUFFER_W;
      const ty = s.trailY * MASK_BUFFER_H;

      // Compute organic multi-harmonic liquid perimeter
      const stretch = reducedMotion ? 0 : Math.min(0.32, s.smoothSpeed * 0.16);
      const asym = reducedMotion ? 0.06 : 0.07 + s.rippleEnergy * 0.05;
      const ripple = reducedMotion ? 0 : 0.045 + s.rippleEnergy * 0.085;

      for (let i = 0; i < NUM_BLOB_POINTS; i++) {
        const theta = (i / NUM_BLOB_POINTS) * Math.PI * 2;
        const rel = theta - s.flowAngle;

        // Asymmetric teardrop/mercury flow + multi-harmonic organic waves
        const directional =
          stretch * (Math.cos(rel) * Math.cos(rel) - 0.35) -
          stretch * 0.32 * Math.cos(rel);

        const organic =
          asym * Math.sin(2 * theta + s.phase * 0.85) +
          asym * 0.75 * Math.cos(3 * theta - s.phase * 1.15) +
          ripple * 0.65 * Math.sin(4 * theta + s.phase * 1.65) +
          ripple * 0.45 * Math.cos(5 * theta - s.phase * 2.2) +
          ripple * 0.28 * Math.sin(6 * theta + s.phase * 2.8);

        mainRadii[i] = baseR * (1 + directional + organic);
      }

      // Draw soft-feathered liquid silhouette using 4 concentric alpha passes (no slow blur filters)
      mCtx.clearRect(0, 0, MASK_BUFFER_W, MASK_BUFFER_H);
      mCtx.globalCompositeOperation = 'source-over';
      mCtx.fillStyle = '#000000';

      const featherOffsets = [3.6, 2.2, 1.0, 0];
      const featherAlphas = [0.22, 0.36, 0.58, 1.0];

      for (let p = 0; p < featherOffsets.length; p++) {
        mCtx.globalAlpha = featherAlphas[p];
        traceOrganicLoop(mCtx, bx, by, mainRadii, NUM_BLOB_POINTS, featherOffsets[p]);
        mCtx.fill();
      }

      // Trailing wake droplet merging naturally into the flow tail
      const wakeDistPx = Math.hypot(bx - tx, by - ty);
      if (!reducedMotion && wakeDistPx > 2.5 && baseR > 3) {
        const wakeX = bx + (tx - bx) * 0.62;
        const wakeY = by + (ty - by) * 0.62;
        const wakeR = baseR * clamp(0.42 + s.smoothSpeed * 0.12, 0.4, 0.68);
        for (let i = 0; i < NUM_WAKE_POINTS; i++) {
          const theta = (i / NUM_WAKE_POINTS) * Math.PI * 2;
          const wobble =
            0.09 * Math.sin(2 * theta - s.phase * 1.4) +
            0.06 * Math.cos(3 * theta + s.phase * 1.9);
          wakeRadii[i] = wakeR * (1 + wobble);
        }
        for (let p = 0; p < featherOffsets.length; p++) {
          mCtx.globalAlpha = featherAlphas[p];
          traceOrganicLoop(mCtx, wakeX, wakeY, wakeRadii, NUM_WAKE_POINTS, featherOffsets[p] * 0.8);
          mCtx.fill();
        }
      }

      // Clip liquid mask cleanly to soft face boundary
      if (cCanvas) {
        mCtx.globalAlpha = 1;
        mCtx.globalCompositeOperation = 'destination-in';
        mCtx.drawImage(cCanvas, 0, 0);
      }
      mCtx.globalCompositeOperation = 'source-over';
      mCtx.globalAlpha = 1;

      // Composite chrome-masked portrait strictly through the liquid silhouette
      dCtx.clearRect(0, 0, dCanvas.width, dCanvas.height);
      dCtx.globalCompositeOperation = 'source-over';
      dCtx.drawImage(mCanvas, 0, 0, dCanvas.width, dCanvas.height);
      dCtx.globalCompositeOperation = 'source-in';
      dCtx.drawImage(aCanvas, 0, 0, dCanvas.width, dCanvas.height);
      dCtx.globalCompositeOperation = 'source-over';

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
          // Initialize droplet right where cursor enters so it blooms from cursor point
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
      } else if (e.pointerType !== 'touch') {
        if (s.active) {
          s.active = false;
          ensureAnimating();
        }
      } else {
        // Touch drag moved outside face ellipse -> smoothly contract
        if (s.active) {
          s.active = false;
          ensureAnimating();
        }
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

      {/* Lightweight Canvas 2D liquid-masked overlay compositing the aligned chrome mask */}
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
