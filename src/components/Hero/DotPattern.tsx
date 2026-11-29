import type { RefObject } from 'react';

interface DotSpec {
  id: string;
  cx: number;
  cy: number;
  r: number;
}

/**
 * Generates an organic, screenprint-inspired diagonal halftone field.
 * Uses deterministic math so SSR/hydration and renders stay identical with zero layout shift.
 */
function buildHalftoneDots(): {
  primary: DotSpec[];
  secondary: DotSpec[];
} {
  const primary: DotSpec[] = [];
  const secondary: DotSpec[] = [];

  // Primary sweeping halftone band (upper-right through center-right diagonal)
  const cols = 15;
  const rows = 10;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const u = col / (cols - 1);
      const v = row / (rows - 1);

      const cx = 620 + col * 58 + (row % 2 === 0 ? 0 : 24);
      const cy = 40 + row * 68 + Math.sin(u * Math.PI * 1.4) * 28;

      // Diagonal wave falloff creates large bold dots near the crest and tiny dots at fringes
      const wave =
        Math.exp(-Math.pow((u - 0.58) * 1.9 + (v - 0.42) * 1.4, 2)) * 0.92 +
        Math.exp(-Math.pow((u - 0.25) * 2.2 - (v - 0.72) * 1.8, 2)) * 0.55;

      const radius = Math.max(0, wave * 20.5 - 2.2);
      if (radius >= 2.2) {
        primary.push({
          id: `p-${row}-${col}`,
          cx: Number(cx.toFixed(1)),
          cy: Number(cy.toFixed(1)),
          r: Number(radius.toFixed(1)),
        });
      }
    }
  }

  // Secondary counter-balance halftone cluster (lower-left & upper-left margin)
  const sCols = 9;
  const sRows = 7;
  for (let row = 0; row < sRows; row++) {
    for (let col = 0; col < sCols; col++) {
      const u = col / (sCols - 1);
      const v = row / (sRows - 1);

      const cx = 42 + col * 48 + (row % 2 === 0 ? 0 : 18);
      const cy = 500 + row * 56 - Math.cos(u * Math.PI) * 18;

      const falloff = Math.exp(-Math.pow((u - 0.32) * 1.9, 2) - Math.pow((v - 0.55) * 1.8, 2));
      const radius = falloff * 12.5 - 1.4;
      if (radius >= 2.0) {
        secondary.push({
          id: `s-${row}-${col}`,
          cx: Number(cx.toFixed(1)),
          cy: Number(cy.toFixed(1)),
          r: Number(radius.toFixed(1)),
        });
      }
    }
  }

  return { primary, secondary };
}

const HALFTONE = buildHalftoneDots();

export interface DotPatternProps {
  primaryScrollRef: RefObject<SVGGElement | null>;
  primaryClusterRef: RefObject<SVGGElement | null>;
  secondaryClusterRef: RefObject<SVGGElement | null>;
  accentMarksRef: RefObject<SVGGElement | null>;
  compact?: boolean;
}

/**
 * Editorial black halftone dot composition rendered as grouped SVG layers
 * so GSAP only animates layer transform groups instead of dozens of DOM nodes.
 */
export function DotPattern({
  primaryScrollRef,
  primaryClusterRef,
  secondaryClusterRef,
  accentMarksRef,
  compact = false,
}: DotPatternProps) {
  const primaryDots = compact
    ? HALFTONE.primary.filter((_, idx) => idx % 2 === 0)
    : HALFTONE.primary;

  return (
    <div className="hero-dot-layer" aria-hidden="true">
      <svg
        className="hero-dot-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g ref={primaryScrollRef}>
          <g ref={primaryClusterRef}>
            {primaryDots.map((dot) => (
              <circle
                key={dot.id}
                cx={dot.cx}
                cy={dot.cy}
                r={dot.r}
                fill="#080808"
              />
            ))}
          </g>
        </g>

        {!compact && (
          <g ref={secondaryClusterRef}>
            {HALFTONE.secondary.map((dot) => (
              <circle
                key={dot.id}
                cx={dot.cx}
                cy={dot.cy}
                r={dot.r}
                fill="#080808"
              />
            ))}
          </g>
        )}

        <g ref={accentMarksRef} stroke="#080808" strokeWidth="1.2">
          {/* Editorial Swiss registration marks */}
          <circle cx="192" cy="186" r="24" strokeDasharray="3 4" />
          <path d="M180 186 H204 M192 174 V198" />

          <circle cx="1290" cy="728" r="34" />
          <path d="M1274 728 H1306 M1290 712 V744" />

          {!compact && (
            <>
              <path d="M720 112 L734 112 M727 105 L727 119" />
              <path d="M510 792 L524 792 M517 785 L517 799" />
              <line x1="86" y1="240" x2="138" y2="240" />
            </>
          )}
        </g>
      </svg>
    </div>
  );
}
