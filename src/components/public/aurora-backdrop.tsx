/**
 * Decorative aurora backdrop.
 *
 * The design system names "Aurora UI" (vibrant gradients, smooth blend,
 * atmospheric depth). This is the restrained, accessible form of it: a fixed
 * SVG motif painted entirely with design tokens, hidden from assistive tech,
 * out of the pointer path, and absolutely positioned so it causes no layout
 * shift. Motion, if any, is owned by CSS under prefers-reduced-motion.
 */
export function AuroraBackdrop() {
  return (
    <div className="aurora-backdrop pointer-events-none" aria-hidden="true">
      <svg
        className="aurora-backdrop__svg"
        viewBox="0 0 1200 520"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <linearGradient id="aurora-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" />
            <stop offset="55%" stopColor="var(--color-secondary)" />
            <stop offset="100%" stopColor="var(--color-background)" />
          </linearGradient>
          <linearGradient id="aurora-ribbon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-accent)" />
            <stop offset="100%" stopColor="var(--color-primary)" />
          </linearGradient>
          <radialGradient id="aurora-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-card)" />
            <stop offset="100%" stopColor="var(--color-secondary)" />
          </radialGradient>
          <filter id="aurora-soften" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="48" />
          </filter>
        </defs>

        <rect width="1200" height="520" fill="url(#aurora-sky)" />
        <g filter="url(#aurora-soften)" opacity="0.55">
          <path
            d="M-120 380 C 180 120, 420 420, 720 190 S 1120 260, 1320 80 L1320 520 L-120 520 Z"
            fill="url(#aurora-ribbon)"
          />
          <path
            d="M-80 480 C 240 260, 500 500, 820 300 S 1160 360, 1320 220 L1320 520 L-80 520 Z"
            fill="url(#aurora-glow)"
          />
        </g>
        <path
          d="M0 430 L120 330 L230 405 L360 250 L470 360 L600 210 L730 340 L860 190 L990 320 L1200 200 L1200 520 L0 520 Z"
          fill="var(--color-card)"
          opacity="0.22"
        />
      </svg>
    </div>
  );
}
