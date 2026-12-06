import type { RefObject } from 'react';

export interface EditorialBackdropProps {
  backdropRef: RefObject<HTMLDivElement | null>;
  lineTopRef: RefObject<HTMLDivElement | null>;
  lineBottomRef: RefObject<HTMLDivElement | null>;
}

const MARQUEE_PHRASE =
  'BUILT BY CURIOSITY \u2022 EXPLORING SYSTEMS \u2022 UNDERSTANDING TECHNOLOGY \u2022\u00A0';

const MARQUEE_SECONDARY =
  'UNDERSTANDING TECHNOLOGY \u2022 BUILT BY CURIOSITY \u2022 EXPLORING SYSTEMS \u2022\u00A0';

/**
 * Dark charcoal-olive editorial environment (#1D1E19) revealed progressively behind the cropped
 * monochrome portrait, hosting independent infinite horizontal typography in Saffron & Warm Ivory.
 */
export function EditorialBackdrop({
  backdropRef,
  lineTopRef,
  lineBottomRef,
}: EditorialBackdropProps) {
  return (
    <div ref={backdropRef} className="hero-editorial-backdrop" aria-hidden="true">
      {/* Dual-line independent infinite marquee behind the cropped portrait */}
      <div className="hero-editorial-marquee-stage">
        <div ref={lineTopRef} className="hero-editorial-row hero-editorial-row--saffron">
          <div className="hero-marquee-group">
            <span>{MARQUEE_PHRASE}</span>
            <span>{MARQUEE_PHRASE}</span>
          </div>
          <div className="hero-marquee-group" aria-hidden="true">
            <span>{MARQUEE_PHRASE}</span>
            <span>{MARQUEE_PHRASE}</span>
          </div>
        </div>

        <div ref={lineBottomRef} className="hero-editorial-row hero-editorial-row--ivory">
          <div className="hero-marquee-group">
            <span>{MARQUEE_SECONDARY}</span>
            <span>{MARQUEE_SECONDARY}</span>
          </div>
          <div className="hero-marquee-group" aria-hidden="true">
            <span>{MARQUEE_SECONDARY}</span>
            <span>{MARQUEE_SECONDARY}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
