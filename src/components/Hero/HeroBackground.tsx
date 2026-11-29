import type { RefObject } from 'react';
import { DotPattern } from './DotPattern';

export interface MetaballNode {
  id: string;
  cx: number;
  cy: number;
  startR: number;
  midR: number;
  endR: number;
  band: 0 | 1 | 2 | 3;
}

export interface ChromaticParticle {
  id: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  ring?: boolean;
}

/**
 * Generates a closed 12-segment organic liquid droplet SVG path centered at (480, 270).
 * Identical topology across all keyframes ensures smooth GSAP `d` attribute morphing.
 */
function makeLiquidDropletPath(
  baseR: number,
  a2: number,
  p2: number,
  a3: number,
  p3: number,
  a4: number,
  p4: number,
): string {
  const cx = 480;
  const cy = 270;
  const count = 12;
  const pts: [number, number][] = [];

  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    const r =
      baseR +
      a2 * Math.cos(2 * theta + p2) +
      a3 * Math.cos(3 * theta + p3) +
      a4 * Math.cos(4 * theta + p4);
    pts.push([
      Number((cx + Math.cos(theta) * r).toFixed(1)),
      Number((cy + Math.sin(theta) * r).toFixed(1)),
    ]);
  }

  const mid = (a: [number, number], b: [number, number]): [number, number] => [
    Number(((a[0] + b[0]) / 2).toFixed(1)),
    Number(((a[1] + b[1]) / 2).toFixed(1)),
  ];

  const firstMid = mid(pts[count - 1], pts[0]);
  let d = `M ${firstMid[0]},${firstMid[1]}`;
  for (let i = 0; i < count; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % count];
    const m = mid(curr, next);
    d += ` Q ${curr[0]},${curr[1]} ${m[0]},${m[1]}`;
  }
  return `${d} Z`;
}

export const DROPLET_KEYFRAMES = {
  idle0: makeLiquidDropletPath(54, 3.5, 0.2, 2.0, 0.8, 1.0, 0.4),
  flow1: makeLiquidDropletPath(57, 10.5, 0.45, 5.2, 1.4, 2.5, 0.9),
  flow2: makeLiquidDropletPath(53, 11.5, 1.85, 6.4, 2.7, 3.2, 2.1),
  flow3: makeLiquidDropletPath(59, 9.5, 3.1, 6.8, 4.0, 2.8, 3.3),
  protrude: makeLiquidDropletPath(62, 13.0, -0.78, 15.5, 0.6, 11.0, 1.2),
  collapsed: makeLiquidDropletPath(22, 2.0, 0, 1.5, 0, 0, 0),
};

/**
 * Generates the original rotated -45deg diagonal metaball lattice centered at (480, 270)
 * on a 960x540 viewBox from commit bdc309c.
 */
function buildMetaballField(): {
  nodes: MetaballNode[];
  particles: ChromaticParticle[];
} {
  const nodes: MetaballNode[] = [];
  const centerX = 480;
  const centerY = 270;
  const pitch = 38;
  const cos = Math.SQRT1_2;
  const sin = -Math.SQRT1_2;

  for (let j = -6; j <= 6; j++) {
    for (let i = -8; i <= 8; i++) {
      const rx = i * pitch;
      const ry = j * pitch;
      const cx = Number((centerX + rx * cos - ry * sin).toFixed(1));
      const cy = Number((centerY + rx * sin + ry * cos).toFixed(1));

      if (cx < -110 || cx > 1070 || cy < -110 || cy > 650) continue;

      const absJ = Math.abs(j);
      const absI = Math.abs(i);
      const dist = Math.hypot(i, j);

      let startR = 0;
      if (absJ === 0 && absI <= 2) {
        startR = 23.5 - absI * 1.2;
      } else if (absJ === 1 && absI <= 2) {
        startR = 17.5 - absI * 2.1;
      } else if (absJ === 2 && absI <= 2) {
        startR = 12 - absI * 2.2;
      } else if (dist <= 3.6) {
        startR = 6.5;
      }

      const midR =
        dist <= 4.8
          ? Math.max(8, 25 - absJ * 2.4 - Math.max(0, absI - 2) * 2.5)
          : dist <= 7.2
            ? 14
            : 6;

      const endR = dist <= 5.5 ? 46 : dist <= 8.5 ? 40 : 34;

      const band: 0 | 1 | 2 | 3 =
        absJ === 0 ? 0 : absJ === 1 ? 1 : absJ === 2 ? 2 : 3;

      nodes.push({
        id: `mb-${i}-${j}`,
        cx,
        cy,
        startR: Number(startR.toFixed(1)),
        midR: Number(midR.toFixed(1)),
        endR: Number(endR.toFixed(1)),
        band,
      });
    }
  }

  const colors = ['#00E5FF', '#FF1ED2', '#FDD500', '#2BFF88'];
  const particles: ChromaticParticle[] = [];
  const count = 18;
  for (let k = 0; k < count; k++) {
    const angle = (k / count) * Math.PI * 2 + 0.22;
    const radiusOrbit = 128 + (k % 3) * 24;
    particles.push({
      id: `pt-${k}`,
      cx: Number((centerX + Math.cos(angle) * radiusOrbit).toFixed(1)),
      cy: Number((centerY + Math.sin(angle) * radiusOrbit * 0.92).toFixed(1)),
      r: k % 4 === 0 ? 4.5 : k % 2 === 0 ? 3.2 : 2.3,
      color: colors[k % colors.length],
      ring: k % 3 === 0,
    });
  }

  return { nodes, particles };
}

export const METABALL_FIELD = buildMetaballField();

export const SCALLOP_PATH_START =
  'M 480,145 C 545,145 552,185 595,205 C 640,225 660,255 628,295 C 598,332 585,375 535,382 C 485,388 475,405 425,385 C 378,365 340,342 352,292 C 365,242 342,202 392,175 C 435,152 440,145 480,145 Z';

export const SCALLOP_PATH_MID =
  'M 480,-15 C 625,-10 675,65 785,105 C 895,145 940,245 875,335 C 815,418 765,505 645,512 C 525,520 445,548 330,505 C 215,462 105,405 142,295 C 175,195 155,75 280,28 C 385,-10 410,-18 480,-15 Z';

export const SCALLOP_PATH_FULL =
  'M 480,-140 C 740,-140 940,-140 1120,-140 C 1120,40 1120,270 1120,440 C 1120,560 1120,680 1120,680 C 860,680 560,680 280,680 C 60,680 -160,680 -160,680 C -160,480 -160,260 -160,80 C -160,-60 -160,-140 -160,-140 C 60,-140 280,-140 480,-140 Z';

export interface HeroBackgroundProps {
  introCurtainRef: RefObject<HTMLDivElement | null>;
  metaballGroupRef: RefObject<SVGGElement | null>;
  liquidDropletRef: RefObject<SVGPathElement | null>;
  cyanFloodRef: RefObject<SVGFEFloodElement | null>;
  magentaFloodRef: RefObject<SVGFEFloodElement | null>;
  greenFloodRef: RefObject<SVGFEFloodElement | null>;
  bandRefs: RefObject<(SVGGElement | null)[]>;
  particlesGroupRef: RefObject<SVGGElement | null>;
  scallopPathRef: RefObject<SVGPathElement | null>;
  yellowCanvasRef: RefObject<HTMLDivElement | null>;
  gridLinesRef: RefObject<HTMLDivElement | null>;
  primaryScrollRef: RefObject<SVGGElement | null>;
  primaryClusterRef: RefObject<SVGGElement | null>;
  secondaryClusterRef: RefObject<SVGGElement | null>;
  accentMarksRef: RefObject<SVGGElement | null>;
  isCompactViewport: boolean;
}

/**
 * Coordinates Stage 1 single liquid droplet preloader, Stage 2 seamless liquid-to-balls
 * splitting inside the shared #metaball-chromatic SVG filter, and Stage 3 original
 * multi-ball intro into the #FDD500 hero canvas.
 */
export function HeroBackground({
  introCurtainRef,
  metaballGroupRef,
  liquidDropletRef,
  cyanFloodRef,
  magentaFloodRef,
  greenFloodRef,
  bandRefs,
  particlesGroupRef,
  scallopPathRef,
  yellowCanvasRef,
  gridLinesRef,
  primaryScrollRef,
  primaryClusterRef,
  secondaryClusterRef,
  accentMarksRef,
  isCompactViewport,
}: HeroBackgroundProps) {
  const bands: (0 | 1 | 2 | 3)[] = [0, 1, 2, 3];

  return (
    <>
      {/* Stage 1-3 black backdrop + shared liquid droplet & multi-ball metaball SVG */}
      <div
        ref={introCurtainRef}
        className="hero-intro-curtain"
        aria-hidden="true"
      >
        <svg
          className="hero-metaball-svg"
          viewBox="0 0 960 540"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <filter
              id="metaball-chromatic"
              x="-15%"
              y="-15%"
              width="130%"
              height="130%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation="4.6" result="blur" />
              <feColorMatrix
                in="blur"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11"
                result="gooAlpha"
              />
              <feFlood floodColor="#FDD500" result="yellowFill" />
              <feComposite
                in="yellowFill"
                in2="gooAlpha"
                operator="in"
                result="yellowGoo"
              />
              <feMorphology
                operator="dilate"
                radius="1.8"
                in="gooAlpha"
                result="dilated"
              />
              <feFlood
                ref={cyanFloodRef}
                floodColor="#00E5FF"
                floodOpacity="0"
                result="cyanC"
              />
              <feComposite
                in="cyanC"
                in2="dilated"
                operator="in"
                result="cyanS"
              />
              <feOffset in="cyanS" dx="-1.8" dy="-1.2" result="cyanO" />

              <feFlood
                ref={magentaFloodRef}
                floodColor="#FF1ED2"
                floodOpacity="0"
                result="magC"
              />
              <feComposite
                in="magC"
                in2="dilated"
                operator="in"
                result="magS"
              />
              <feOffset in="magS" dx="1.8" dy="1.2" result="magO" />

              <feFlood
                ref={greenFloodRef}
                floodColor="#2BFF88"
                floodOpacity="0"
                result="grnC"
              />
              <feComposite
                in="grnC"
                in2="dilated"
                operator="in"
                result="grnS"
              />
              <feOffset in="grnS" dx="0" dy="-1.4" result="grnO" />

              <feMerge>
                <feMergeNode in="grnO" />
                <feMergeNode in="cyanO" />
                <feMergeNode in="magO" />
                <feMergeNode in="yellowGoo" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer chromatic ring & dot particles (hidden during Stage 1, bloom in Stage 2) */}
          <g ref={particlesGroupRef}>
            {METABALL_FIELD.particles.map((p) =>
              p.ring ? (
                <circle
                  key={p.id}
                  cx={p.cx}
                  cy={p.cy}
                  r={p.r}
                  fill="none"
                  stroke={p.color}
                  strokeWidth="1.5"
                />
              ) : (
                <circle key={p.id} cx={p.cx} cy={p.cy} r={p.r} fill={p.color} />
              ),
            )}
          </g>

          {/* Shared metaball group: Stage 1 single liquid droplet splits into Stage 2/3 balls */}
          <g ref={metaballGroupRef} filter="url(#metaball-chromatic)">
            <path
              ref={liquidDropletRef}
              d={DROPLET_KEYFRAMES.idle0}
              fill="#FDD500"
            />
            <path
              ref={scallopPathRef}
              d={SCALLOP_PATH_START}
              fill="#FDD500"
              opacity="0"
            />
            {bands.map((bandIndex) => (
              <g
                key={bandIndex}
                ref={(el) => {
                  if (bandRefs.current) {
                    bandRefs.current[bandIndex] = el;
                  }
                }}
              >
                {METABALL_FIELD.nodes
                  .filter((n) => n.band === bandIndex)
                  .map((node) => (
                    <circle
                      key={node.id}
                      data-band={node.band}
                      data-target-cx={node.cx}
                      data-target-cy={node.cy}
                      data-start-r={node.startR}
                      data-mid-r={node.midR}
                      data-end-r={node.endR}
                      cx={480}
                      cy={270}
                      r={0}
                      fill="#FDD500"
                    />
                  ))}
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* Phase 03 settled yellow canvas */}
      <div ref={yellowCanvasRef} className="hero-canvas-reveal" aria-hidden="true" />

      {/* Editorial Swiss hairline registration grid */}
      <div ref={gridLinesRef} className="hero-grid-lines" aria-hidden="true">
        <div className="absolute inset-y-0 left-[7.5%] w-px bg-[#0F0F0C]/10 hidden md:block" />
        <div className="absolute inset-y-0 right-[8%] w-px bg-[#0F0F0C]/10 hidden md:block" />
        <div className="absolute inset-x-0 top-[56%] h-px bg-[#0F0F0C]/8" />
      </div>

      {/* Irregular black halftone dots & rounded-square marks */}
      <DotPattern
        primaryScrollRef={primaryScrollRef}
        primaryClusterRef={primaryClusterRef}
        secondaryClusterRef={secondaryClusterRef}
        accentMarksRef={accentMarksRef}
        compact={isCompactViewport}
      />
    </>
  );
}
