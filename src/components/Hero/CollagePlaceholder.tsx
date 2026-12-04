export interface CollagePlaceholderProps {
  label: string;
  aspectRatio: string;
  className?: string;
}

/**
 * Reusable pure white (#FFFFFF) editorial image placeholder with an explicit aspect ratio
 * and a minimal uppercase caption positioned above its top-left edge.
 */
export function CollagePlaceholder({
  label,
  aspectRatio,
  className = '',
}: CollagePlaceholderProps) {
  return (
    <figure className={`collage-item ${className}`.trim()}>
      <figcaption className="collage-item-label">{label}</figcaption>
      <div
        className="collage-item-surface"
        style={{ aspectRatio }}
        aria-label={label}
      />
    </figure>
  );
}
