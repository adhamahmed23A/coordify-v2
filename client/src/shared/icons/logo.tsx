import { Workflow } from "lucide-react"

import { cn } from "@/shared/lib/utils"

const LOGO_CONTENT = {
  name: "Coordify",
} as const

type LogoProps = {
  /** "full" = tile + wordmark (navbar); "mark" = tile only (tight spaces) */
  variant?: "full" | "mark"
  className?: string
}

/**
 * Coordify logo (D30): lucide Workflow (components linked on a canvas)
 * on a 28px primary tile, followed by the wordmark.
 */
export function Logo({ variant = "full", className }: LogoProps) {
  const { name } = LOGO_CONTENT

  return (
    <span className={cn("inline-flex items-center gap-inline", className)}>
      <span
        aria-hidden="true"
        className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground"
      >
        <Workflow />
      </span>
      {variant === "full" ? (
        <span className="text-lg font-semibold">{name}</span>
      ) : (
        <span className="sr-only">{name}</span>
      )}
    </span>
  )
}
