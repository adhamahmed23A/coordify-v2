"use client"

import { useRef } from "react"

import { TextHoverEffect } from "@/shared/components/animations/text-hover-effect"
import { useOnScreenMotion } from "@/shared/hooks/use-on-screen-motion"

/*
 * The wordmark in viewBox units: 72 is upstream's size. The letters run from about y -8
 * (ascenders, the i's dot) to 51 (baseline): the box ends at 46, so the page's bottom edge
 * cuts the bottom of the letters (and the y's tail)
 */
const WORDMARK = { fontSize: 72, viewBox: "0 -10 300 56" } as const

type FooterWordmarkProps = {
  text: string
}

/**
 * The large outlined wordmark at the bottom of the footer (ADR-0039), with
 * Aceternity TextHoverEffect (ADR-0030): the outline draws itself once it
 * scrolls into view, then a --primary glow follows the cursor across the
 * letters. Before that it's in the page but invisible, so the space is kept.
 * Under reduced motion it's a static outline. Decorative: the logo above
 * already names the product.
 */
export function FooterWordmark({ text }: FooterWordmarkProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { reducedMotion, seen } = useOnScreenMotion(ref)

  return (
    <div ref={ref} aria-hidden="true" className="w-full font-semibold">
      {seen && !reducedMotion ? (
        <TextHoverEffect text={text} duration={0.2} {...WORDMARK} className="h-auto" />
      ) : (
        <TextHoverEffect text={text} {...WORDMARK} isStatic className={reducedMotion ? "h-auto" : "h-auto opacity-0"} />
      )}
    </div>
  )
}
