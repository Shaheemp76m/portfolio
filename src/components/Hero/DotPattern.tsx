import type { RefObject } from 'react';

interface HalftoneMark {
  id: string;
  kind: 'circle' | 'squircle';
  x: number;
  y: number;
  size: number;
  rx?: number;
  rotation?: number;
}

/**
 * Generates an organic, irregular black halftone field mixing circular dots
 * and rounded-square (squircle) marks with variable density and clear editorial
 * breathing room around the header, headline, and footer copy.
 */
function buildDesktopMarks(): {
  primary: HalftoneMark[];
  secondary: HalftoneMark[];
} {
  const primary: HalftoneMark[] = [];
  const secondary: HalftoneMark[] = [];

  const hash = (a: number, b: number) => {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const cols = 15;
  const rows = 9;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const u = col / (cols - 1);
      const v = row / (rows - 1);

      const jitterX = (hash(col, row) - 0.5) * 34;
      const jitterY = (hash(row + 7, col + 3) - 0.5) * 30;

      const x = -25 + col * 106 + (row % 2 === 0 ? 0 : 48) + jitterX;
      const y = -15 + row * 110 + Math.sin(u * Math.PI * 1.4) * 24 + jitterY;

      // Clear header, eyebrow meta, headline, and footer copy zones
      const inHeaderSafeZone = y < 112;
      const inFooterSafeZone = y > 720;
      const inHeadlineCore = x > -10 && x < 925 && y > 160 && y < 625;
      if (inHeaderSafeZone || inFooterSafeZone || inHeadlineCore) continue;

      const upperRightWave = Math.exp(
        -Math.pow((u - 0.78) * 1.7 + (v - 0.34) * 1.35, 2),
      );
      const upperLeftWave =
        Math.exp(-Math.pow((u - 0.22) * 2.1 + (v - 0.18) * 2.0, 2)) * 0.6;
      const lowerEdgeWave =
        Math.exp(-Math.pow((u - 0.62) * 1.8 - (v - 0.72) * 1.8, 2)) * 0.72;

      const energy = upperRightWave * 0.92 + upperLeftWave + lowerEdgeWave;
      const size = energy * 15.5 + hash(col * 3, row * 5) * 4.5 - 1.5;

      if (size < 3.0) continue;

      const isSquircle = hash(col + 11, row + 19) > 0.64;
      const isSecondary = u < 0.45 && v > 0.55;

      const mark: HalftoneMark = {
        id: `m-${row}-${col}`,
        kind: isSquircle ? 'squircle' : 'circle',
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
        size: Number(Math.min(16.5, size).toFixed(1)),
        rx: isSquircle
          ? Number((Math.min(16.5, size) * 0.36).toFixed(1))
          : undefined,
        rotation: isSquircle
          ? Math.round((hash(col, row + 2) - 0.5) * 32 + 45)
          : undefined,
      };

      if (isSecondary) {
        secondary.push(mark);
      } else {
        primary.push(mark);
      }
    }
  }

  return { primary, secondary };
}

// Curated mobile marks positioned strictly in open yellow areas around the recomposed layout
const MOBILE_MARKS: HalftoneMark[] = [
  { id: 'mob-1', kind: 'circle', x: 545, y: 410, size: 11 },
  { id: 'mob-2', kind: 'squircle', x: 615, y: 445, size: 9.5, rx: 3.5, rotation: 38 },
  { id: 'mob-3', kind: 'circle', x: 515, y: 488, size: 7.5 },
  { id: 'mob-4', kind: 'circle', x: 580, y: 545, size: 13 },
  { id: 'mob-5', kind: 'squircle', x: 660, y: 505, size: 11, rx: 4, rotation: 52 },
  { id: 'mob-6', kind: 'circle', x: 735, y: 430, size: 8 },
  { id: 'mob-7', kind: 'circle', x: 845, y: 395, size: 12.5 },
  { id: 'mob-8', kind: 'squircle', x: 895, y: 465, size: 10, rx: 3.6, rotation: 28 },
  { id: 'mob-9', kind: 'circle', x: 785, y: 525, size: 9 },
  { id: 'mob-10', kind: 'circle', x: 535, y: 615, size: 10 },
  { id: 'mob-11', kind: 'squircle', x: 625, y: 650, size: 8.5, rx: 3, rotation: 44 },
  { id: 'mob-12', kind: 'circle', x: 880, y: 605, size: 14 },
];

const HALFTONE = buildDesktopMarks();

export interface DotPatternProps {
  primaryScrollRef: RefObject<SVGGElement | null>;
  primaryClusterRef: RefObject<SVGGElement | null>;
  secondaryClusterRef: RefObject<SVGGElement | null>;
  accentMarksRef: RefObject<SVGGElement | null>;
  compact?: boolean;
}

function renderMark(mark: HalftoneMark) {
  if (mark.kind === 'squircle') {
    const side = Number((mark.size * 1.55).toFixed(1));
    const half = side / 2;
    return (
      <rect
        key={mark.id}
        x={Number((mark.x - half).toFixed(1))}
        y={Number((mark.y - half).toFixed(1))}
        width={side}
        height={side}
        rx={mark.rx}
        transform={
          mark.rotation
            ? `rotate(${mark.rotation} ${mark.x} ${mark.y})`
            : undefined
        }
        fill="#0F0F0C"
      />
    );
  }

  return (
    <circle
      key={mark.id}
      cx={mark.x}
      cy={mark.y}
      r={mark.size}
      fill="#0F0F0C"
    />
  );
}

/**
 * Editorial black halftone dot & squircle pattern rendered as grouped SVG layers
 * so GSAP animates compact layer groups cleanly at 60fps.
 */
export function DotPattern({
  primaryScrollRef,
  primaryClusterRef,
  secondaryClusterRef,
  accentMarksRef,
  compact = false,
}: DotPatternProps) {
  const primaryMarks = compact ? MOBILE_MARKS : HALFTONE.primary;

  return (
    <div className="hero-dot-layer" aria-hidden="true">
      <svg
        className="hero-dot-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g ref={primaryScrollRef}>
          <g ref={primaryClusterRef}>{primaryMarks.map(renderMark)}</g>
        </g>

        {!compact && (
          <g ref={secondaryClusterRef}>
            {HALFTONE.secondary.map(renderMark)}
          </g>
        )}

        <g ref={accentMarksRef} stroke="#0F0F0C" strokeWidth="1.2">
          {!compact && (
            <>
              <circle cx="176" cy="176" r="22" strokeDasharray="3 4" />
              <path d="M164 176 H188 M176 164 V188" />
              <path d="M740 132 L754 132 M747 125 L747 139" />
              <line x1="84" y1="208" x2="132" y2="208" />
              <circle cx="1310" cy="646" r="28" />
              <path d="M1296 646 H1324 M1310 632 V660" />
            </>
          )}
          {compact && (
            <>
              <circle cx="568" cy="605" r="18" strokeDasharray="3 4" />
              <path d="M558 605 H578 M568 595 V615" />
            </>
          )}
        </g>
      </svg>
    </div>
  );
}
