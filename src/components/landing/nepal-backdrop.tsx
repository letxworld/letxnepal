/**
 * Animated Nepal backdrop for the landing page.
 *
 * Pure CSS + inline SVG: no image request, no layout shift, no canvas. Layers
 * drift slowly to suggest moving cloud and light over the Himalaya. All motion
 * is decorative, aria-hidden, and disabled by the global prefers-reduced-motion
 * rule. Colours come from design tokens; no raw hex.
 */
export function NepalBackdrop() {
  return (
    <div className="nepal-backdrop" aria-hidden="true">
      <div className="nepal-backdrop__sky" />
      <div className="nepal-backdrop__sun" />
      <svg
        className="nepal-backdrop__mountains"
        viewBox="0 0 1440 620"
        preserveAspectRatio="xMidYMax slice"
        focusable="false"
      >
        <defs>
          <linearGradient id="np-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-secondary)" />
            <stop offset="100%" stopColor="var(--color-primary)" />
          </linearGradient>
          <linearGradient id="np-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" />
            <stop offset="100%" stopColor="var(--color-foreground)" />
          </linearGradient>
        </defs>

        {/* Far range */}
        <path
          className="nepal-backdrop__layer nepal-backdrop__layer--far"
          d="M0 470 L180 300 L300 390 L470 190 L610 350 L760 210 L900 360 L1080 240 L1240 380 L1440 250 L1440 620 L0 620 Z"
          fill="url(#np-far)"
        />
        {/* Snow caps, drawn as shape not colour alone */}
        <g className="nepal-backdrop__layer nepal-backdrop__layer--snow" fill="var(--color-card)">
          <path d="M470 190 L520 250 L492 240 L470 262 L448 240 L420 250 Z" />
          <path d="M760 210 L805 265 L780 254 L760 275 L740 254 L715 265 Z" />
          <path d="M1080 240 L1120 290 L1100 280 L1080 298 L1060 280 L1040 290 Z" />
        </g>
        {/* Near range */}
        <path
          className="nepal-backdrop__layer nepal-backdrop__layer--near"
          d="M0 560 L220 390 L380 500 L560 350 L720 490 L920 340 L1100 490 L1280 390 L1440 520 L1440 620 L0 620 Z"
          fill="url(#np-near)"
        />
        {/* Prayer-flag line: a small, culturally specific detail */}
        <path
          d="M-20 150 Q 720 60 1460 150"
          fill="none"
          stroke="var(--color-card)"
          strokeWidth="2"
          opacity="0.35"
        />
      </svg>
      <div className="nepal-backdrop__cloud nepal-backdrop__cloud--one" />
      <div className="nepal-backdrop__cloud nepal-backdrop__cloud--two" />
      <div className="nepal-backdrop__veil" />
    </div>
  );
}
