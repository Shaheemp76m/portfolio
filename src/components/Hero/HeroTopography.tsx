import { useEffect, useRef } from 'react';

export interface HeroTopographyProps {
  reducedMotion?: boolean;
}

interface ContourLoopSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  points: number;
  rot: number;
  freqA: number;
  freqB: number;
  ampA: number;
  ampB: number;
  phaseOffset: number;
  driftX: number;
  driftY: number;
  speed: number;
  opacity: number;
}

interface ContourWaveSpec {
  xStart: number;
  xEnd: number;
  baseY: number;
  slopeY: number;
  points: number;
  amp1: number;
  amp2: number;
  freq1: number;
  freq2: number;
  phaseOffset: number;
  speed: number;
  opacity: number;
}

const LOOP_SPECS: ContourLoopSpec[] = [
  // Left topographic elevation cluster (nested irregular contours)
  { cx: 190, cy: 430, rx: 230, ry: 310, points: 14, rot: -0.28, freqA: 2, freqB: 3, ampA: 0.16, ampB: 0.11, phaseOffset: 0.2, driftX: 16, driftY: 12, speed: 0.26, opacity: 0.26 },
  { cx: 195, cy: 425, rx: 162, ry: 218, points: 14, rot: -0.24, freqA: 2, freqB: 3, ampA: 0.18, ampB: 0.12, phaseOffset: 0.9, driftX: 12, driftY: 14, speed: 0.30, opacity: 0.24 },
  { cx: 202, cy: 420, rx: 98, ry: 132, points: 12, rot: -0.20, freqA: 3, freqB: 2, ampA: 0.14, ampB: 0.10, phaseOffset: 1.7, driftX: 10, driftY: 9, speed: 0.34, opacity: 0.22 },

  // Right topographic elevation cluster (nested irregular contours)
  { cx: 1255, cy: 360, rx: 250, ry: 335, points: 14, rot: 0.22, freqA: 2, freqB: 3, ampA: 0.17, ampB: 0.11, phaseOffset: 2.1, driftX: -15, driftY: 13, speed: 0.24, opacity: 0.26 },
  { cx: 1265, cy: 355, rx: 174, ry: 234, points: 14, rot: 0.26, freqA: 3, freqB: 2, ampA: 0.15, ampB: 0.12, phaseOffset: 2.9, driftX: -12, driftY: 10, speed: 0.29, opacity: 0.23 },
  { cx: 1272, cy: 350, rx: 102, ry: 138, points: 12, rot: 0.30, freqA: 2, freqB: 4, ampA: 0.14, ampB: 0.09, phaseOffset: 3.6, driftX: -9, driftY: 8, speed: 0.33, opacity: 0.21 },

  // Lower-left subtle basin contour
  { cx: 360, cy: 840, rx: 220, ry: 155, points: 12, rot: 0.14, freqA: 2, freqB: 3, ampA: 0.15, ampB: 0.10, phaseOffset: 4.3, driftX: 14, driftY: -10, speed: 0.25, opacity: 0.22 },
  { cx: 365, cy: 845, rx: 140, ry: 98, points: 12, rot: 0.18, freqA: 3, freqB: 2, ampA: 0.14, ampB: 0.09, phaseOffset: 5.0, driftX: 10, driftY: -8, speed: 0.29, opacity: 0.20 },
];

const WAVE_SPECS: ContourWaveSpec[] = [
  // Sweeping upper-horizon contour ridge
  { xStart: -80, xEnd: 1520, baseY: 150, slopeY: 45, points: 11, amp1: 58, amp2: 32, freq1: 2.4, freq2: 4.1, phaseOffset: 0.4, speed: 0.22, opacity: 0.20 },
  // Sweeping lower-horizon contour ridge
  { xStart: -80, xEnd: 1520, baseY: 735, slopeY: -55, points: 11, amp1: 64, amp2: 34, freq1: 2.2, freq2: 3.8, phaseOffset: 2.5, speed: 0.20, opacity: 0.22 },
];

function buildClosedLoopPath(spec: ContourLoopSpec, t: number): string {
  const n = spec.points;
  const xs = new Float32Array(n);
  const ys = new Float32Array(n);
  const cosR = Math.cos(spec.rot);
  const sinR = Math.sin(spec.rot);
  const localT = t * spec.speed + spec.phaseOffset;

  const cx = spec.cx + Math.sin(localT * 0.7) * spec.driftX;
  const cy = spec.cy + Math.cos(localT * 0.55) * spec.driftY;

  for (let i = 0; i < n; i++) {
    const theta = (i / n) * Math.PI * 2;
    const mod =
      1 +
      spec.ampA * Math.sin(spec.freqA * theta + localT) +
      spec.ampB * Math.cos(spec.freqB * theta - localT * 0.8);
    const lx = Math.cos(theta) * spec.rx * mod;
    const ly = Math.sin(theta) * spec.ry * mod;
    xs[i] = cx + lx * cosR - ly * sinR;
    ys[i] = cy + lx * sinR + ly * cosR;
  }

  const sx = ((xs[n - 1] + xs[0]) * 0.5).toFixed(1);
  const sy = ((ys[n - 1] + ys[0]) * 0.5).toFixed(1);
  let d = `M ${sx} ${sy}`;

  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const mx = ((xs[i] + xs[next]) * 0.5).toFixed(1);
    const my = ((ys[i] + ys[next]) * 0.5).toFixed(1);
    d += ` Q ${xs[i].toFixed(1)} ${ys[i].toFixed(1)} ${mx} ${my}`;
  }

  return `${d} Z`;
}

function buildOpenWavePath(spec: ContourWaveSpec, t: number): string {
  const n = spec.points;
  const xs = new Float32Array(n);
  const ys = new Float32Array(n);
  const localT = t * spec.speed + spec.phaseOffset;

  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    xs[i] = spec.xStart + (spec.xEnd - spec.xStart) * u;
    ys[i] =
      spec.baseY +
      spec.slopeY * u +
      spec.amp1 * Math.sin(u * Math.PI * spec.freq1 + localT) +
      spec.amp2 * Math.cos(u * Math.PI * spec.freq2 - localT * 0.75);
  }

  let d = `M ${xs[0].toFixed(1)} ${ys[0].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const mx = ((xs[i] + xs[i + 1]) * 0.5).toFixed(1);
    const my = ((ys[i] + ys[i + 1]) * 0.5).toFixed(1);
    d += ` Q ${xs[i].toFixed(1)} ${ys[i].toFixed(1)} ${mx} ${my}`;
  }
  d += ` T ${xs[n - 1].toFixed(1)} ${ys[n - 1].toFixed(1)}`;
  return d;
}

/**
 * Subtle, continuously morphing topographic contour line network behind the hero typography & portrait.
 * Uses direct SVG path mutation via requestAnimationFrame with zero filters and zero React re-renders.
 */
export function HeroTopography({ reducedMotion = false }: HeroTopographyProps) {
  const loopRefs = useRef<(SVGPathElement | null)[]>([]);
  const waveRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId: number | null = null;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = (now - startTime) / 1000;

      for (let i = 0; i < LOOP_SPECS.length; i++) {
        const el = loopRefs.current[i];
        if (el) {
          el.setAttribute('d', buildClosedLoopPath(LOOP_SPECS[i], t));
        }
      }

      for (let i = 0; i < WAVE_SPECS.length; i++) {
        const el = waveRefs.current[i];
        if (el) {
          el.setAttribute('d', buildOpenWavePath(WAVE_SPECS[i], t));
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [reducedMotion]);

  return (
    <div className="hero-topography-layer" aria-hidden="true">
      <svg
        className="hero-topography-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {LOOP_SPECS.map((spec, i) => (
          <path
            key={`loop-${i}`}
            ref={(el) => {
              loopRefs.current[i] = el;
            }}
            d={buildClosedLoopPath(spec, 0)}
            stroke="#AAA497"
            strokeWidth="1.2"
            strokeOpacity={spec.opacity}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {WAVE_SPECS.map((spec, i) => (
          <path
            key={`wave-${i}`}
            ref={(el) => {
              waveRefs.current[i] = el;
            }}
            d={buildOpenWavePath(spec, 0)}
            stroke="#AAA497"
            strokeWidth="1.2"
            strokeOpacity={spec.opacity}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    </div>
  );
}
