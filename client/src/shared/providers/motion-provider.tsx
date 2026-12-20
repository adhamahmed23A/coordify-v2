"use client"

import type { ReactNode } from "react"
import { MotionConfig } from "motion/react"

/**
 * App-wide Motion settings (ADR-0026). reducedMotion="user" drops transform
 * animations when the OS asks for reduced motion and keeps fades (D12).
 * Motion's JavaScript animations ignore the global reduced-motion CSS rule,
 * so this provider is what covers them.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
