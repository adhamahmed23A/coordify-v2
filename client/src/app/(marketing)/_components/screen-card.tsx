import type { ReactNode } from "react"

import { SpotlightSurface } from "@/shared/components/animations/spotlight-surface"
import { cn } from "@/shared/lib/utils"
import { Card } from "@/shared/ui/card"

type ScreenCardProps = {
  className?: string
  children: ReactNode
}

/**
 * The frame of an app screen on the landing: the same surface as a Features
 * card (SpotlightSurface around a transparent, ring-less shadcn Card,
 * ADR-0030), so every section shares one card look, border and cursor
 * spotlight. The Card holding the screen is inert: its real buttons, tabs and
 * fields never take focus or clicks, while the surface still follows the cursor.
 * Used by: every How it works step, the Workspace window (ADR-0037)
 */
export function ScreenCard({ className, children }: ScreenCardProps) {
  return (
    <SpotlightSurface className="h-full rounded-xl">
      <Card inert className={cn("marketing-spotlight-card h-full", className)}>
        {children}
      </Card>
    </SpotlightSurface>
  )
}
