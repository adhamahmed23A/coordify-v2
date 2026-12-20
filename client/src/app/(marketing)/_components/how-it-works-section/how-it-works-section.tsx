import { SectionHeading } from "../section-heading"

import { DescribeScene } from "./describe-scene"
import { DesignScene } from "./design-scene"
import { HowItWorksTimeline, type HowItWorksStep } from "./how-it-works-timeline"
import { ReviewScene } from "./review-scene"
import { SetupScene } from "./setup-scene"

const HOW_IT_WORKS_SECTION_CONTENT = {
  id: "how-it-works",
  heading: "Four steps, two teams, one diagram",
  stepLabel: "Step",
  steps: {
    setup: {
      title: "Set up your project",
      description:
        "Create a project and invite your team. Each person gets a role for this project: Admin, Requirements or Engineer.",
    },
    describe: {
      title: "Describe what you need",
      description:
        "Chat with the AI in plain words and attach files. The conversation becomes the requirements engineers read.",
    },
    design: {
      title: "Engineers design it live",
      description:
        "Engineers build the diagram together on one canvas, with AI drafting and reviewing, then submit a version.",
    },
    review: {
      title: "Review and approve",
      description:
        "Your team comments on the version. An Owner approves it or sends it back, while the draft keeps moving.",
    },
  },
} as const

/**
 * Landing How it works section (ADR-0034): the journey from a new project to an
 * approved design (J1–J4) as a scroll timeline. A --primary beam fills the line
 * as you scroll, each step's number lights up as you reach it, and each step
 * has an animated illustration card.
 */
export function HowItWorksSection() {
  const { id, heading, stepLabel, steps } = HOW_IT_WORKS_SECTION_CONTENT
  const headingId = `${id}-heading`

  const timeline: HowItWorksStep[] = [
    { ...steps.setup, illustration: <SetupScene /> },
    { ...steps.describe, illustration: <DescribeScene /> },
    { ...steps.design, illustration: <DesignScene /> },
    { ...steps.review, illustration: <ReviewScene /> },
  ]

  return (
    <section id={id} aria-labelledby={headingId} className="flex-column w-full scroll-mt-header gap-group">
      <SectionHeading id={headingId} text={heading} />
      <HowItWorksTimeline steps={timeline} stepLabel={stepLabel} />
    </section>
  )
}
