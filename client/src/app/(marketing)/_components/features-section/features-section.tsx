import { SectionHeading } from "../section-heading"

import { AiIllustration } from "./ai-illustration"
import { CanvasIllustration } from "./canvas-illustration"
import { ChatIllustration } from "./chat-illustration"
import { FeatureCard } from "./feature-card"
import { UploadIllustration } from "./upload-illustration"
import { VersionsIllustration } from "./versions-illustration"

const FEATURES_SECTION_CONTENT = {
  id: "features",
  heading: "From a conversation to an approved architecture",
  cards: {
    chat: {
      title: "Describe it in plain words",
      description: "Tell the AI chat what you need. The conversation becomes the requirements engineers read.",
    },
    upload: {
      title: "Add files for context",
      description: "Attach briefs, specs or screenshots, and the AI reads them along with the conversation.",
    },
    ai: {
      title: "AI on the engineer's side",
      description: "Draft a diagram from the requirements, get suggestions and reviews, and explain it in plain language.",
    },
    versions: {
      title: "Every submission is a version",
      description: "Submitting freezes a snapshot for review while the draft keeps moving.",
    },
    canvas: {
      title: "Build the diagram together",
      description: "Engineers work on one live canvas and see each other's edits as they happen.",
    },
  },
} as const

/**
 * Landing Features section (ADR-0029). Two-row bento from lg: row 1 is chat,
 * upload and AI, row 2 is versions + canvas (wide). From md it's two columns,
 * with the canvas across both. Cards enter row by row, so the steps restart at
 * 1 on each row.
 */
export function FeaturesSection() {
  const { id, heading, cards } = FEATURES_SECTION_CONTENT
  const headingId = `${id}-heading`

  return (
    <section id={id} aria-labelledby={headingId} className="flex-column w-full scroll-mt-header gap-group">
      <SectionHeading id={headingId} text={heading} />
      {/* Two-row bento from lg, two columns from md (canvas across both), one on phones; as wide as the logo marquee (ADR-0029) */}
      <ul className="grid w-full max-w-300 grid-cols-1 gap-stack md:grid-cols-2 lg:grid-cols-3">
        <FeatureCard {...cards.chat} step={1}>
          <ChatIllustration />
        </FeatureCard>
        <FeatureCard {...cards.upload} step={2}>
          <UploadIllustration />
        </FeatureCard>
        <FeatureCard {...cards.ai} step={3}>
          <AiIllustration />
        </FeatureCard>
        <FeatureCard {...cards.versions} step={1}>
          <VersionsIllustration />
        </FeatureCard>
        <FeatureCard {...cards.canvas} step={2} className="md:col-span-2">
          <CanvasIllustration />
        </FeatureCard>
      </ul>
    </section>
  )
}
