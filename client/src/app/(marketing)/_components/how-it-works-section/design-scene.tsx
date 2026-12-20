"use client"

import { Check, MousePointer2, Send, Sparkles, Spline, Square } from "lucide-react"

import LatticeLoader from "@/shared/components/animations/lattice-loader"
import { ScrollScene } from "@/shared/components/animations/scroll-scene"
import { AvatarGroup } from "@/shared/ui/avatar"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"

import { MARKETING_PROJECT_NAME } from "../../constants/marketing-project-constants"
import { MARKETING_AI_THINKING_LOADER } from "../../constants/marketing-ai-voice-constants"
import { PresenceCursor } from "../presence-cursor"
import { BookingDiagram, NODES } from "./booking-diagram"
import { TeamAvatar } from "../team-avatar"
import { ScreenCard } from "../screen-card"

/* Step 3 (J3): engineers build the diagram together, with AI drafting, then submit a version (R10, R20, R22) */
const DESIGN_SCENE_CONTENT = {
  title: MARKETING_PROJECT_NAME,
  description: "Diagram",
  draft: "Draft",
  inReview: "v3 · In review",
  drafting: "Drafting from the requirements",
  submit: "Submit",
  submitted: "Version 3 submitted for review",
  tools: { select: "Select", node: "Add node", connect: "Connect", ai: "Draft with AI" },
} as const

/*
 * The beats, as points of the scroll (ScrollScene): the AI drafts from the
 * requirements → the nodes appear → the edges draw in → Leo edits the
 * Reminder job → Submit is pressed → version 3 is in review.
 */
const BEATS = [0.2, 0.32, 0.44, 0.56, 0.68, 0.74] as const
const BEAT = { drafting: 1, nodes: 2, edges: 3, leoEdits: 4, pressed: 5, submitted: 6 } as const

/* Leo's cursor: resting off to the side, then on the Reminder job (stage px) */
const LEO_AWAY = [440, 116] as const
const LEO_ON_NODE = [NODES.worker.x + 24, NODES.worker.y + 6] as const

/**
 * How it works, step 3 (ADR-0035): the diagram editor, built from the app's
 * own components (shadcn Card, Button, Badge, Avatar) and diagram nodes in
 * their palette slots. A toolbar Card sits on the canvas. As it scrolls past: the AI drafts, the nodes appear and the
 * edges draw in, Leo edits a node (presence outline, live highlight), then
 * Submit freezes version 3 for review. Under reduced motion it shows the
 * submitted diagram.
 */
export function DesignScene() {
  const { title, description, draft, inReview, drafting, submit, submitted, tools } = DESIGN_SCENE_CONTENT

  return (
    <ScrollScene beats={BEATS} className="how-screen">
      {(beat) => {
        const isSubmitted = beat >= BEAT.submitted
        return (
          <ScreenCard className="relative gap-0 pb-0">
            <CardHeader className="border-b">
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
              <CardAction className="flex items-center gap-inline">
                <AvatarGroup className="hidden @md:flex">
                  <TeamAvatar person="maya" />
                  <TeamAvatar person="leo" />
                </AvatarGroup>
                {isSubmitted ? (
                  <Badge key="review" className="marketing-appear">
                    {inReview}
                  </Badge>
                ) : (
                  <Badge key="draft" variant="outline">
                    {draft}
                  </Badge>
                )}
                <Button
                  className="marketing-press hidden @sm:inline-flex"
                  data-pressed={beat === BEAT.pressed ? "" : undefined}
                >
                  <Send data-icon="inline-start" />
                  {submit}
                </Button>
              </CardAction>
            </CardHeader>

            <CardContent className="relative flex min-h-0 flex-1 px-0">
              <BookingDiagram
                nodes={beat >= BEAT.nodes}
                edges={beat >= BEAT.edges}
                selected={beat >= BEAT.leoEdits ? { node: "worker", person: "leo" } : undefined}
                highlight={beat >= BEAT.leoEdits ? "worker" : undefined}
              >
                {beat >= BEAT.edges && <PresenceCursor person="leo" at={beat >= BEAT.leoEdits ? LEO_ON_NODE : LEO_AWAY} />}
              </BookingDiagram>

              {/* The canvas toolbar: a small Card of ghost icon buttons; the AI tool is on while it drafts. Hidden on phone-width cards, where the diagram needs the room */}
              <Card size="sm" className="absolute top-3 left-3 hidden w-fit gap-0 p-1 @sm:flex">
                <div className="flex flex-col gap-1">
                  <Button variant="ghost" size="icon" aria-label={tools.select}>
                    <MousePointer2 />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={tools.node}>
                    <Square />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={tools.connect}>
                    <Spline />
                  </Button>
                  <Button variant={beat === BEAT.drafting ? "secondary" : "ghost"} size="icon" aria-label={tools.ai}>
                    <Sparkles />
                  </Button>
                </div>
              </Card>

              {/* While the AI drafts: a small status Card at the top of the canvas */}
              {beat === BEAT.drafting && (
                <Card size="sm" className="marketing-appear absolute top-3 left-1/2 w-max -translate-x-1/2">
                  <CardContent className="flex items-center gap-inline text-muted-foreground">
                    <LatticeLoader label={drafting} {...MARKETING_AI_THINKING_LOADER} />
                  </CardContent>
                </Card>
              )}

              {isSubmitted && (
                <Card size="sm" className="how-toast">
                  <CardContent className="flex items-center gap-inline">
                    <Check className="size-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate">{submitted}</span>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </ScreenCard>
        )
      }}
    </ScrollScene>
  )
}
