import type { ReactNode } from "react"

import { FadeUp } from "@/shared/components/animations/fade-up"
import { SpotlightSurface } from "@/shared/components/animations/spotlight-surface"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"

type FeatureCardProps = {
  title: string
  description: string
  /** Entrance step within its row: each step starts MOTION.stagger (100ms) later */
  step?: number
  className?: string
  /** The animated illustration (ADR-0029). Decorative, so it is hidden from assistive tech */
  children?: ReactNode
}

/**
 * One Features card (ADR-0029), built on the stock shadcn Card: the illustration
 * on top, then the title and one sentence. The copy carries the meaning, so the
 * illustration is aria-hidden. The li places the card in the grid and animates it.
 * SpotlightSurface (Magic UI MagicCard, ADR-0030) draws the surface, the border
 * and the cursor spotlight, so the Card inside is transparent and ring-less.
 */
export function FeatureCard({ title, description, step, className, children }: FeatureCardProps) {
  return (
    <FadeUp as="li" step={step} inView className={className}>
      <SpotlightSurface className="h-full rounded-xl">
        <Card className="marketing-spotlight-card h-full">
          <CardContent>
            <div aria-hidden="true" inert className="features-illustration">
              {children}
            </div>
          </CardContent>
          <CardHeader>
            {/* CardTitle is a div: the h3 inside gives the card its heading and inherits the title styles */}
            <CardTitle className="text-lg">
              <h3>{title}</h3>
            </CardTitle>
            {/* Landing body copy is text-base (D31); the stock description is text-sm */}
            <CardDescription className="marketing-body">{description}</CardDescription>
          </CardHeader>
        </Card>
      </SpotlightSurface>
    </FadeUp>
  )
}
