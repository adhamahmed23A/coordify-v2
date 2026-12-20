/**
 * Motion tokens (D12) as numbers for the Motion library (seconds).
 * Keep in sync with --duration-* and --ease-out in src/shared/styles/globals.css.
 */
export const MOTION = {
  duration: {
    fast: 0.22,
    base: 0.28,
    slow: 0.34,
  },
  ease: {
    out: [0.2, 0, 0, 1],
  },
  /** Delay between items of an entrance sequence */
  stagger: 0.1,
  /** How far an entering element rises, in px */
  offsetY: 8,
  /** Logo marquee travel speed, in px per second (ADR-0027) */
  marqueeSpeed: 40,
  /**
   * A scroll scene's tilt-in (ScrollScene, ADR-0035): over the first 30% of
   * its scroll range it goes from 10° back, 24px low and 40% opacity to flat
   */
  sceneTiltIn: { until: 0.3, rotateX: 10, y: 24, opacity: 0.4 },
  /**
   * A counting number's spring (NumberTicker on the landing: the Pricing
   * price, the Workspace Insights tiles). Just past critical damping, so it
   * settles on its value in about 0.9s without overshooting. Magic UI's own
   * spring (damping 60, stiffness 100) took ~2.6s and lingered one short of
   * the price
   */
  numberSpring: { stiffness: 40, damping: 13 },
} as const;
