import type { SVGProps } from "react"

import { cn } from "@/shared/lib/utils"

/**
 * An SVG with the illustration line-art rules built in (D22, design-system § 11):
 * no fill, `currentColor` strokes at 1.5px with round caps and joins, and the
 * stroke width kept at 1.5px whatever size the SVG is drawn at
 * (`non-scaling-stroke` on every shape inside). The color starts at muted-foreground.
 * Decorative, so it is aria-hidden; the copy next to it carries the meaning.
 *
 * <LineArt viewBox="0 0 120 48"><rect … /></LineArt>
 */
export function LineArt({ className, children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
      className={cn("line-art text-muted-foreground", className)}
    >
      {children}
    </svg>
  )
}
