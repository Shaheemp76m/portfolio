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
 * Minimal editorial top bar containing portfolio identity, metadata,
 * compact interactive hero index buttons, and WCAG motion pause toggle.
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

      <nav className="hero-nav" aria-label="Hero editorial index">
        {NAV_ITEMS.map((item, index) => {
          const isActive = activeTopic === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTopic(item.id)}
              aria-current={isActive ? 'true' : undefined}
              className={`hero-nav-item ${
                index > 0 ? 'hero-nav-item--secondary' : ''
              } ${isActive ? '!bg-[#080808] !text-[#F9E900]' : ''}`}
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
