"use client"

import type { ReactNode } from "react"

import { Timeline } from "@/shared/components/animations/timeline"
import { usePrefersReducedMotion } from "@/shared/hooks/use-prefers-reduced-motion"

export type HowItWorksStep = {
  title: string
  description: string
  /** The step's card (HowItWorksCard with its illustration) */
  illustration: ReactNode
}

/**
 * The steps on an Aceternity Timeline (ADR-0034). Each step's title and copy
 * stay in view (sticky) beside its card while you scroll through it. The step
 * number is decorative (the h3 says "Step n" to screen readers). Under reduced
 * motion the beam is drawn in full instead of following the scroll.
 */
type HowItWorksTimelineProps = {
  steps: HowItWorksStep[]
  /** The word read before each step's number by screen readers ("Step" → "Step 1: …") */
  stepLabel: string
}

export function HowItWorksTimeline({ steps, stepLabel }: HowItWorksTimelineProps) {
  const reducedMotion = usePrefersReducedMotion()

  const data = steps.map(({ title, description, illustration }, index) => {
    const number = index + 1

    return {
      marker: (
        <span aria-hidden="true" data-step={number} className="how-step-marker">
          {number}
        </span>
      ),
      title: (
        <div className="flex flex-col gap-inline">
          {/* As tall as the 40px marker, so the heading's first line sits level with the number */}
          <h3 className="flex min-h-10 items-center text-xl font-semibold tracking-tight text-balance">
            <span>
              <span className="sr-only">
                {stepLabel} {number}:{" "}
              </span>
              {title}
            </span>
          </h3>
          <p className="marketing-body">{description}</p>
        </div>
      ),
      content: illustration,
    }
  })

  return <Timeline data={data} isStatic={reducedMotion} stickyClassName="how-step-sticky" className="max-w-300" />
}
