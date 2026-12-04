/**
 * Organic saffron Bezier curves weaving behind the portrait and across
 * the right edge of the SHAHEEM headline (matching the editorial reference).
 */
export function HeroSaffronCurve() {
  return (
    <div className="hero-saffron-curve-layer" aria-hidden="true">
      <svg
        className="hero-saffron-curve-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="saffronCurveFade"
            x1="880"
            y1="820"
            x2="1125"
            y2="640"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#D9A441" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#D9A441" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#D9A441" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        {/* Primary sweeping contour from upper-right edge behind portrait into left loop */}
        <path
          d="M 1605 224 C 1455 278 1315 385 1110 502 C 895 625 565 688 432 642 C 374 622 384 548 498 486 C 598 432 690 422 765 426"
          stroke="#D9A441"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Secondary lower-right accent loop tucked behind the shoulder */}
        <path
          d="M 920 638 C 1030 632 1126 638 1118 666 C 1110 694 1005 748 888 820"
          stroke="url(#saffronCurveFade)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Editorial framing details positioned around the portrait and SHAHEEM headline:
 * top identity index bar, discipline stack, italic curiosity quote, and bottom metadata.
 */
export function HeroEditorialDetails() {
  return (
    <div className="hero-editorial-details">
      {/* Top Framing Row */}
      <div className="hero-meta-row hero-meta-row--top">
        <div className="hero-meta-cluster">
          <span className="hero-meta-label">01 — IDENTITY</span>
          <span className="hero-meta-rule hero-meta-rule--wide" aria-hidden="true" />
        </div>
        <div className="hero-meta-cluster hero-meta-cluster--right">
          <span className="hero-meta-label">PERSONAL PORTFOLIO</span>
        </div>
      </div>

      {/* Left of Portrait: Discipline Stack */}
      <div className="hero-discipline-stack">
        <span className="hero-discipline-accent" aria-hidden="true" />
        <div className="hero-discipline-lines">
          <span>CYBERSECURITY</span>
          <span>SYSTEMS</span>
          <span>ENGINEERING</span>
        </div>
      </div>

      {/* Right of Portrait: Editorial Manifesto Quote */}
      <p className="hero-manifesto-quote">
        Driven by curiosity,
        <br className="hero-manifesto-br" /> exploring systems, and
        <br className="hero-manifesto-br" /> building things that push
        <br className="hero-manifesto-br" /> my understanding of
        <br className="hero-manifesto-br" />{' '}
        <span className="hero-manifesto-highlight">
          <span className="hero-manifesto-highlight-text">technology.</span>
        </span>
      </p>

      {/* Bottom Framing Row */}
      <div className="hero-meta-row hero-meta-row--bottom">
        <div className="hero-meta-cluster">
          <svg
            className="hero-location-pin"
            viewBox="0 0 16 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M8 1C4.41 1 1.5 3.91 1.5 7.5C1.5 12.12 8 18.75 8 18.75C8 18.75 14.5 12.12 14.5 7.5C14.5 3.91 11.59 1 8 1ZM8 9.95C6.65 9.95 5.55 8.85 5.55 7.5C5.55 6.15 6.65 5.05 8 5.05C9.35 5.05 10.45 6.15 10.45 7.5C10.45 8.85 9.35 9.95 8 9.95Z"
              fill="#D9A441"
            />
          </svg>
          <span className="hero-meta-label">BASED IN INDIA</span>
          <span className="hero-meta-rule hero-meta-rule--short" aria-hidden="true" />
        </div>
        <div className="hero-meta-cluster hero-meta-cluster--right">
          <span className="hero-meta-rule hero-meta-rule--short" aria-hidden="true" />
          <span className="hero-meta-label">BUILT BY CURIOSITY</span>
        </div>
      </div>
    </div>
  );
}
