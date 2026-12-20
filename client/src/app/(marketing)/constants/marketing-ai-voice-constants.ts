/*
 * Marketing landing: how the AI "speaks" in every illustration (ADR-0029,
 * ADR-0030, ADR-0034), so all its appearances read as one assistant: it thinks
 * first (React Bits LatticeLoader), then its words resolve one by one (React
 * Bits BlurText).
 * Used by: Features (chat and AI cards), How it works (describe and design steps)
 */

/* How long the AI thinks before it answers, in ms */
export const MARKETING_AI_THINKING_MS = 1200

/* The thinking loader. Its cells are the illustration's primary accent (D22) */
export const MARKETING_AI_THINKING_LOADER = {
  color: "var(--primary)",
  fontSize: "var(--text-caption)",
  cellSize: 4,
  gap: 2,
  glow: false,
} as const

/* The AI's words resolve one by one: blur 8px → sharp, rising 4px, 60ms apart */
export const MARKETING_AI_STREAM = {
  trigger: "load",
  animateBy: "words",
  direction: "bottom",
  delay: 60,
  stepDuration: 0.35,
  blur: 8,
  distance: 4,
} as const
