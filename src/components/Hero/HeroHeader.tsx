import type { RefObject } from 'react';

export interface HeroHeaderProps {
  headerRef: RefObject<HTMLElement | null>;
  activeTopic: string;
  onSelectTopic: (topic: string) => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'OVERVIEW' },
  { id: 'lab', label: 'LAB' },
  { id: 'notes', label: 'NOTES' },
] as const;

/**
 * Minimal header preserving the centered emblem and right-aligned navigation pills.
 */
export function HeroHeader({
  headerRef,
  activeTopic,
  onSelectTopic,
}: HeroHeaderProps) {
  return (
    <header ref={headerRef} className="hero-header">
      <div className="hero-header-spacer hidden lg:block" aria-hidden="true" />

      {/* Editorial center emblem */}
      <div className="hero-header-emblem hidden lg:flex" aria-hidden="true">
        <svg width="38" height="18" viewBox="0 0 38 18" fill="none">
          <ellipse cx="19" cy="9" rx="17" ry="7.5" stroke="currentColor" strokeWidth="1.25" />
          <ellipse cx="19" cy="9" rx="11" ry="7.5" stroke="currentColor" strokeWidth="1.25" />
          <ellipse cx="19" cy="9" rx="5" ry="7.5" stroke="currentColor" strokeWidth="1.25" />
          <line x1="19" y1="1.5" x2="19" y2="16.5" stroke="currentColor" strokeWidth="1.25" />
        </svg>
      </div>

      <nav className="hero-nav" aria-label="Hero editorial index">
        {NAV_ITEMS.map((item, index) => {
          const isActive = activeTopic === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTopic(item.id)}
              aria-current={isActive ? 'true' : undefined}
              data-active={isActive ? 'true' : 'false'}
              className={`hero-nav-item ${
                index > 0 ? 'hero-nav-item--secondary' : ''
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
