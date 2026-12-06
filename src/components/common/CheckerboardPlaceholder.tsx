import type { CSSProperties } from 'react';

export interface CheckerboardPlaceholderProps {
  /** Optional square cell size in px (defaults cleanly to 24px for consistent grids). */
  cellSize?: number;
  className?: string;
  label?: string;
}

/**
 * Reusable pure black-and-white checkerboard image placeholder using a sharp
 * CSS repeating-conic-gradient pattern without blur, shadows, or photographic imagery.
 */
export function CheckerboardPlaceholder({
  cellSize = 24,
  className = '',
  label,
}: CheckerboardPlaceholderProps) {
  const period = cellSize * 2;
  const style: CSSProperties = {
    backgroundColor: '#ffffff',
    backgroundImage:
      'repeating-conic-gradient(#111112 0% 25%, #ffffff 0% 50%)',
    backgroundSize: `${period}px ${period}px`,
    backgroundPosition: '0 0',
  };

  return (
    <div
      className={`checkerboard-placeholder ${className}`.trim()}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
