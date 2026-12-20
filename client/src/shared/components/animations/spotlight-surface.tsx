"use client"

import type { ReactNode } from "react"

import { usePrefersReducedMotion } from "@/shared/hooks/use-prefers-reduced-motion"

import { MagicCard } from "./magic-card"

/* How far the cursor spotlight reaches, in px */
const SPOTLIGHT_SIZE = 260

/*
 * Under reduced motion the spotlight is switched off by color, not size:
 * MagicCard's style template drops a 0 size ("radial-gradient(px …"), which
 * makes the whole background invalid and loses the border.
 */
const SPOTLIGHT_OFF = {
  gradientFrom: "var(--border)",
  gradientTo: "var(--border)",
  gradientColor: "transparent",
} as const

type SpotlightSurfaceProps = {
  /** Rounding and size, e.g. "h-full rounded-xl" (MagicCard inherits its radius) */
  className?: string
  children: ReactNode
}

/**
 * A bordered surface with a cursor spotlight and a --primary border glow
 * (Magic UI MagicCard, ADR-0030). Put a transparent, ring-less shadcn Card
 * inside it: the surface draws the background and the border.
 * Landing only (design-system § 8). Under reduced motion it is a plain bordered surface.
 *
 * <SpotlightSurface className="h-full rounded-xl">
 *   <Card className="h-full bg-transparent ring-0">…</Card>
 * </SpotlightSurface>
 */
export function SpotlightSurface({ className, children }: SpotlightSurfaceProps) {
  const reducedMotion = usePrefersReducedMotion()

  return (
    <MagicCard className={className} gradientSize={SPOTLIGHT_SIZE} {...(reducedMotion ? SPOTLIGHT_OFF : {})}>
      {children}
    </MagicCard>
  )
}
