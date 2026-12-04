/**
 * Organic saffron Bezier curves weaving behind the portrait and across
 * the right edge of the SHAHEEM headline.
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
