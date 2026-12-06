import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import type { ProjectEntry } from '../../config/projects';
import { SITE_COLORS } from '../../config/site';
import { useHeadingReveal } from '../../hooks/useHeadingReveal';
import { CheckerboardPlaceholder } from '../common/CheckerboardPlaceholder';

interface FrameGeometry {
  w: number;
  h: number;
  clipPath: string;
  strokePath: string;
}

/** Returns true when a project image slot holds a CSS color dummy rather than an image URL/path. */
function isColorSlot(value: string): boolean {
  return /^(#|rgb\(|rgba\(|hsl\(|hsla\()/i.test(value.trim());
}

/**
 * Generates exact outer clip path and 1px-inset stroke path with rounded corners
 * and a stepped diagonal bottom-right cutout pocket that always clears the caption.
 */
function buildFrameGeometry(w: number, h: number, captionWidth: number): FrameGeometry {
  const safeW = Math.max(120, Math.round(w));
  const safeH = Math.max(120, Math.round(h));
  const compact = safeW < 230;

  const r = compact ? 7 : 8;
  const notchH = compact ? 23 : 30;
  const notchY = safeH - notchH;
  const bevel = compact ? 16 : 30;
  const minLeftEdge = compact ? r + bevel + 6 : r + bevel + 20;

  const neededPocket = Math.max(
    compact ? safeW * 0.6 : 138,
    captionWidth + (compact ? 14 : 18),
  );
  const pocketW = Math.min(safeW - minLeftEdge, neededPocket);
  const notchRightStart = safeW - pocketW;
  const notchLeftEnd = notchRightStart - bevel;

  const buildPath = (inset: number): string => {
    const x0 = inset;
    const y0 = inset;
    const x1 = safeW - inset;
    const y1 = safeH - inset;
    const ny = notchY - inset;
    const nrs = notchRightStart;
    const nle = notchLeftEnd;
    const cr = Math.max(4, r - inset);
    const b1 = nrs - Math.min(14, bevel * 0.45);
    const b2 = nle + Math.min(14, bevel * 0.45);

    return [
      `M ${x0 + cr} ${y0}`,
      `L ${x1 - cr} ${y0}`,
      `Q ${x1} ${y0} ${x1} ${y0 + cr}`,
      `L ${x1} ${ny - cr}`,
      `Q ${x1} ${ny} ${x1 - cr} ${ny}`,
      `L ${nrs} ${ny}`,
      `C ${b1} ${ny} ${b2} ${y1} ${nle} ${y1}`,
      `L ${x0 + cr} ${y1}`,
      `Q ${x0} ${y1} ${x0} ${y1 - cr}`,
      `L ${x0} ${y0 + cr}`,
      `Q ${x0} ${y0} ${x0 + cr} ${y0}`,
      'Z',
    ].join(' ');
  };

  return {
    w: safeW,
    h: safeH,
    clipPath: buildPath(0),
    strokePath: buildPath(0.75),
  };
}

function ProjectSlotLayer({ src, className }: { src: string; className: string }) {
  if (isColorSlot(src)) {
    return (
      <div
        className={className}
        style={{ backgroundColor: src }}
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={src}
      alt=""
      className={className}
      decoding="async"
      draggable={false}
    />
  );
}

export interface ProjectCardProps {
  project: ProjectEntry;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const clipId = useId().replace(/:/g, '');
  const [isTouchRevealed, setIsTouchRevealed] = useState(false);

  useHeadingReveal(captionRef, {
    triggerRef: cardRef,
    color: SITE_COLORS.saffron,
    start: 'top 92%',
  });
  const [geom, setGeom] = useState<FrameGeometry>(() =>
    buildFrameGeometry(320, Math.round(320 / project.aspectRatio), 130),
  );

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const measure = () => {
      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const captionW = captionRef.current?.offsetWidth ?? 120;
      setGeom(buildFrameGeometry(rect.width, rect.height, captionW));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(card);
    return () => ro.disconnect();
  }, [project.aspectRatio, project.title, project.year]);

  /** On touch devices without hover, first tap previews `imagePrimary`; second tap navigates to `href`. */
  const handleCardClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) {
      if (!isTouchRevealed) {
        e.preventDefault();
        setIsTouchRevealed(true);
      }
    }
  };

  return (
    <article
      className={`proj-card-slot ${project.featured ? 'proj-card-slot--featured' : ''}`}
      data-proj-card
    >
      <a
        ref={cardRef}
        href={project.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleCardClick}
        onBlur={() => setIsTouchRevealed(false)}
        className={`proj-card ${isTouchRevealed ? 'is-revealed' : ''}`}
        style={{ aspectRatio: String(project.aspectRatio) }}
        aria-label={`${project.title} (${project.year})`}
      >
        <svg className="proj-clip-defs" aria-hidden="true" width="0" height="0">
          <defs>
            <clipPath id={clipId}>
              <path d={geom.clipPath} />
            </clipPath>
          </defs>
        </svg>

        {/* Clipped checkerboard base + independent primary/secondary dummy slots */}
        <div
          className="proj-card-media"
          style={{ clipPath: `url(#${clipId})` }}
        >
          <div className="proj-card-base">
            <CheckerboardPlaceholder
              cellSize={20}
              label={`${project.title} placeholder`}
            />
          </div>

          {/* Independently configurable secondary slot (held ready without extra interaction) */}
          <div className="proj-card-secondary" data-project-secondary aria-hidden="true">
            <ProjectSlotLayer src={project.imageSecondary} className="proj-card-slot-fill" />
          </div>

          {/* Primary slot revealed via top-origin elliptical expansion on hover/tap */}
          <div className="proj-card-reveal" data-project-primary aria-hidden="true">
            <ProjectSlotLayer src={project.imagePrimary} className="proj-card-reveal-fill" />
          </div>
        </div>

        {/* SVG frame outlines: base muted hairline + Saffron highlight overlay */}
        <svg
          className="proj-card-frame proj-card-frame--base"
          viewBox={`0 0 ${geom.w} ${geom.h}`}
          fill="none"
          aria-hidden="true"
        >
          <path d={geom.strokePath} stroke="currentColor" strokeWidth="1.25" />
        </svg>
        <svg
          className="proj-card-frame proj-card-frame--overlay"
          viewBox={`0 0 ${geom.w} ${geom.h}`}
          fill="none"
          aria-hidden="true"
        >
          <path d={geom.strokePath} stroke="currentColor" strokeWidth="1.6" />
        </svg>

        {/* Essential metadata only: project title and year */}
        <div ref={captionRef} className="proj-card-caption">
          <h3 className="proj-card-title">{project.title}</h3>
          <span className="proj-card-year">{project.year}</span>
        </div>
      </a>
    </article>
  );
}
