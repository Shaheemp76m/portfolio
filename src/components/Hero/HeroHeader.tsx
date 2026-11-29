import type { RefObject } from 'react';

export interface HeroHeaderProps {
  headerRef: RefObject<HTMLElement | null>;
  isMotionPaused: boolean;
  onToggleMotion: () => void;
  activeTopic: string;
  onSelectTopic: (topic: string) => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: '01 / OVERVIEW' },
  { id: 'lab', label: '02 / LAB' },
  { id: 'notes', label: '03 / NOTES' },
] as const;

/**
 * Fixed editorial header visible from 0.00s: transitions from yellow-on-black
 * during the Phase 01 organic graphic intro to black-on-yellow as the canvas fills.
 */
export function HeroHeader({
  headerRef,
  isMotionPaused,
  onToggleMotion,
  activeTopic,
  onSelectTopic,
}: HeroHeaderProps) {
  return (
    <header ref={headerRef} className="hero-header">
      <div className="hero-brand-group">
        <span className="hero-wordmark">SHAHEEM</span>
        <span className="hero-tag">PERSONAL PORTFOLIO</span>
        <span className="hero-tag hero-tag--dark hero-nav-hide-tablet">
          EXP // 2026
        </span>
      </div>

      {/* Editorial center emblem echoing the reference header rhythm */}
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

        <button
          type="button"
          onClick={onToggleMotion}
          aria-label={isMotionPaused ? 'Play ambient motion' : 'Pause ambient motion'}
          className="hero-motion-toggle"
        >
          {isMotionPaused ? 'PLAY' : 'PAUSE'}
        </button>
      </nav>
    </header>
  );
}
