export interface CollagePlaceholderProps {
  label: string;
  aspectRatio: string;
  className?: string;
  imageSrc?: string;
  imageAlt?: string;
  objectPosition?: string;
}

/**
 * Reusable editorial image frame with an explicit aspect ratio, optional photograph,
 * and a minimal uppercase caption positioned above its top-left edge.
 */
export function CollagePlaceholder({
  label,
  aspectRatio,
  className = '',
  imageSrc,
  imageAlt,
  objectPosition = 'center center',
}: CollagePlaceholderProps) {
  return (
    <figure className={`collage-item ${className}`.trim()}>
      <figcaption className="collage-item-label">{label}</figcaption>
      <div
        className="collage-item-surface"
        style={{ aspectRatio }}
        aria-label={imageSrc ? undefined : label}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={imageAlt ?? label}
            className="collage-item-img"
            style={{ objectPosition }}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : null}
      </div>
    </figure>
  );
}
