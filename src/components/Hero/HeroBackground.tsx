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
 * Generates a rotated -45deg diagonal metaball lattice centered at (480, 270)
 * on a 960x540 viewBox so Phase 01 forms the central diagonal organic cluster,
 * Phase 02 stretches into parallel wavy bands, and Phase 03 merges into yellow.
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
      // Rotated -45deg lattice coordinates
      const rx = i * pitch;
      const ry = j * pitch;
      const cx = Number((centerX + rx * cos - ry * sin).toFixed(1));
      const cy = Number((centerY + rx * sin + ry * cos).toFixed(1));

      // Keep nodes inside/near expanded viewport bounds
      if (cx < -110 || cx > 1070 || cy < -110 || cy > 650) continue;

      const absJ = Math.abs(j);
      const absI = Math.abs(i);
      const dist = Math.hypot(i, j);

      // Phase 01 radii mirror the reference's central wavy ribbon + flanking blobs + outer dots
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

      // Phase 02 radii bridge along each diagonal row i while keeping black gaps between rows j
      const midR =
        dist <= 4.8
          ? Math.max(8, 25 - absJ * 2.4 - Math.max(0, absI - 2) * 2.5)
          : dist <= 7.2
            ? 14
            : 6;

      // Phase 03 radii expand past pitch * 0.78 so all wavy bands fuse laterally into yellow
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

  // Surrounding chromatic ring & dot particles seen around the cluster in Phase 01-02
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

// Scalloped SVG path keyframes for smooth Phase 02->03 perimeter morph
export const SCALLOP_PATH_START =
  'M 480,145 C 545,145 552,185 595,205 C 640,225 660,255 628,295 C 598,332 585,375 535,382 C 485,388 475,405 425,385 C 378,365 340,342 352,292 C 365,242 342,202 392,175 C 435,152 440,145 480,145 Z';

export const SCALLOP_PATH_MID =
  'M 480,-15 C 625,-10 675,65 785,105 C 895,145 940,245 875,335 C 815,418 765,505 645,512 C 525,520 445,548 330,505 C 215,462 105,405 142,295 C 175,195 155,75 280,28 C 385,-10 410,-18 480,-15 Z';

export const SCALLOP_PATH_FULL =
  'M 480,-140 C 740,-140 940,-140 1120,-140 C 1120,40 1120,270 1120,440 C 1120,560 1120,680 1120,680 C 860,680 560,680 280,680 C 60,680 -160,680 -160,680 C -160,480 -160,260 -160,80 C -160,-60 -160,-140 -160,-140 C 60,-140 280,-140 480,-140 Z';

export interface HeroBackgroundProps {
  introCurtainRef: RefObject<HTMLDivElement | null>;
  metaballGroupRef: RefObject<SVGGElement | null>;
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
 * Coordinates Phase 01-03 liquid metaball + chromatic outline intro,
 * scalloped SVG path morph into #FDD500 canvas, and persistent halftone marks.
 */
export function HeroBackground({
  introCurtainRef,
  metaballGroupRef,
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
      {/* Phase 01-03 black backdrop + liquid metaball chromatic SVG */}
      <div
        ref={introCurtainRef}
        className="hero-intro-curtain"
        aria-hidden="true"
      >
        <svg
          className="w-full h-full block"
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
              <feGaussianBlur in="SourceGraphic" stdDeviation="7.5" result="blur" />
              <feColorMatrix
                in="blur"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11"
                result="gooAlpha"
              />
              {/* Pure yellow fill inside thresholded alpha to avoid dark edge halo */}
              <feFlood floodColor="#FDD500" result="yellowFill" />
              <feComposite
                in="yellowFill"
                in2="gooAlpha"
                operator="in"
                result="yellowGoo"
              />
              {/* Dilated contour for cyan & magenta offset chromatic fringes */}
              <feMorphology
                operator="dilate"
                radius="3.2"
                in="gooAlpha"
                result="dilated"
              />
              <feFlood floodColor="#00E5FF" floodOpacity="0.95" result="cyanC" />
              <feComposite
                in="cyanC"
                in2="dilated"
                operator="in"
                result="cyanS"
              />
              <feOffset in="cyanS" dx="-3.2" dy="-2" result="cyanO" />

              <feFlood floodColor="#FF1ED2" floodOpacity="0.95" result="magC" />
              <feComposite
                in="magC"
                in2="dilated"
                operator="in"
                result="magS"
              />
              <feOffset in="magS" dx="3.2" dy="2" result="magO" />

              <feFlood floodColor="#2BFF88" floodOpacity="0.55" result="grnC" />
              <feComposite
                in="grnC"
                in2="dilated"
                operator="in"
                result="grnS"
              />
              <feOffset in="grnS" dx="0" dy="-2.5" result="grnO" />

              <feMerge>
                <feMergeNode in="grnO" />
                <feMergeNode in="cyanO" />
                <feMergeNode in="magO" />
                <feMergeNode in="yellowGoo" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer chromatic ring & dot particles */}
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

          {/* Liquid metaball diagonal wavy bands + scalloped perimeter morph */}
          <g ref={metaballGroupRef} filter="url(#metaball-chromatic)">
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
                      data-mid-r={node.midR}
                      data-end-r={node.endR}
                      cx={node.cx}
                      cy={node.cy}
                      r={node.startR}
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
