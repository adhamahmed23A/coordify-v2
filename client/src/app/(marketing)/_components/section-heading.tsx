"use client"

import { useRef } from "react"

import { TextGenerateEffect } from "@/shared/components/animations/text-generate-effect"
import { useOnScreenMotion } from "@/shared/hooks/use-on-screen-motion"

/* Words resolve 60ms apart, 0.4s each: a 7-word heading finishes in about 0.8s */
const GENERATE = { stagger: 0.06, duration: 0.4 } as const

type SectionHeadingProps = {
  /** The heading's id, for the section's aria-labelledby */
  id: string
  text: string
}

/**
 * A landing section heading (h2), the same for every section below the hero
 * (ADR-0030). When it first scrolls into view, its words resolve from blur one
 * by one (Aceternity TextGenerateEffect). Before that, the text is in the page
 * but invisible, so the space is kept and the effect plays where it can be
 * seen. Under reduced motion it's plain text.
 */
export function SectionHeading({ id, text }: SectionHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null)
  const { reducedMotion, seen } = useOnScreenMotion(ref)

  return (
    <h2 ref={ref} id={id} className="type-title max-w-180 text-center">
      {reducedMotion ? text : seen ? <TextGenerateEffect words={text} {...GENERATE} /> : <span className="opacity-0">{text}</span>}
    </h2>
  )
}
