import { cva } from "class-variance-authority"
import { Workflow } from "lucide-react"

import { cn } from "@/shared/lib/utils"

const LOGO_CONTENT = {
  name: "Coordify",
} as const

/* The tile, its icon and the wordmark grow together (D30). Icon sizes follow the icon scale (D25) */
const logoTileVariants = cva("grid place-items-center bg-primary text-primary-foreground", {
  variants: {
    size: {
      // 28px tile, 16px icon (md)
      default: "size-7 rounded-lg [&_svg]:size-4",
      // 40px tile, 24px icon (xl)
      lg: "size-10 rounded-xl [&_svg]:size-6",
    },
  },
  defaultVariants: { size: "default" },
})

const logoWordmarkVariants = cva("font-semibold", {
  variants: {
    size: {
      default: "text-lg",
      // 20px and up use tracking-tight (design-system § 4.1)
      lg: "text-xl tracking-tight",
    },
  },
  defaultVariants: { size: "default" },
})

type LogoProps = {
  /** "full" = tile + wordmark (navbar); "mark" = tile only (tight spaces) */
  variant?: "full" | "mark"
  /** "default" = navbar size; "lg" = standalone, e.g. above the auth forms */
  size?: "default" | "lg"
  className?: string
}

/**
 * Coordify logo (D30): lucide Workflow (components linked on a canvas)
 * on a primary tile, followed by the wordmark.
 */
export function Logo({ variant = "full", size = "default", className }: LogoProps) {
  const { name } = LOGO_CONTENT

  return (
    <span className={cn("inline-flex items-center gap-inline", className)}>
      <span aria-hidden="true" className={logoTileVariants({ size })}>
        <Workflow />
      </span>
      {variant === "full" ? (
        <span className={logoWordmarkVariants({ size })}>{name}</span>
      ) : (
        <span className="sr-only">{name}</span>
      )}
    </span>
  )
}
