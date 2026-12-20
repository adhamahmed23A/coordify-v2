"use client"

import { Check, Pencil, Plus, Undo2 } from "lucide-react"

import { ScrollScene } from "@/shared/components/animations/scroll-scene"
import { MOTION } from "@/shared/lib/motion"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card"
import { Separator } from "@/shared/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs"

import { MARKETING_PROJECT_NAME } from "../../constants/marketing-project-constants"
import { MARKETING_TEAM } from "../../constants/marketing-team-constants"
import { TeamAvatar } from "../team-avatar"
import { ScreenCard } from "../screen-card"

/*
 * Step 4 (J4): the Reviews screen. Every submission is a version (R20); the
 * team reads what changed, comments (R13), and only the Owner approves (R21).
 * Unlike step 3 it shows no canvas: it is about versions and decisions.
 */
const REVIEW_SCENE_CONTENT = {
  title: "Reviews",
  description: MARKETING_PROJECT_NAME,
  inReview: "In review",
  approved: "Approved",
  version: "Version",
  today: "today",
  versions: [
    { id: "3", meta: "Maya · today" },
    { id: "2", meta: "Sent back · last week" },
    { id: "1", meta: "Approved · 3 weeks ago" },
  ],
  changesTitle: "Changes since version 2",
  changes: [
    { kind: "added", label: "Added", text: "Queue between Bookings API and Reminder job" },
    { kind: "changed", label: "Changed", text: "Reminder job sends email and SMS" },
  ],
  commentsTitle: "Comments",
  thread: [
    { person: "nora", text: "Could reminders go by SMS too?" },
    { person: "maya", text: "Done in this version: email and SMS." },
  ],
  sendBack: "Send back",
  approve: "Approve",
} as const

/*
 * The beats, as points of the scroll (ScrollScene): version 3 opens → its
 * changes are listed → Nora's comment → Maya's reply → the Owner presses
 * Approve → version 3 is approved.
 */
const BEATS = [0.2, 0.32, 0.44, 0.54, 0.64, 0.72] as const
const BEAT = { opened: 1, changes: 2, comment: 3, reply: 4, pressed: 5, approved: 6 } as const

/* The changes are listed one after another, MOTION.stagger (100ms) apart */
const CHANGE_STAGGER_MS = MOTION.stagger * 1000

const CHANGE_ICON = { added: Plus, changed: Pencil } as const

/**
 * How it works, step 4 (ADR-0035): the Reviews screen, built from the app's
 * own components (shadcn Card, Tabs in the line style, Badge, Button, Avatar,
 * Separator). As it scrolls past: version 3 opens, its changes since version 2
 * are listed, Nora comments and Maya replies, then the Owner approves and the
 * status Badge turns from "In review" to "Approved" (as on the Features
 * versions card). Under reduced motion it shows the approved version.
 */
export function ReviewScene() {
  const content = REVIEW_SCENE_CONTENT
  const { title, description, inReview, approved, version, today, versions } = content

  return (
    <ScrollScene beats={BEATS} className="how-screen">
      {(beat) => {
        const isApproved = beat >= BEAT.approved
        return (
          <ScreenCard className="gap-0 pb-0">
            <CardHeader className="border-b">
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
              <CardAction>
                {isApproved ? (
                  <Badge key="approved" variant="outline" className="marketing-appear">
                    <Check data-icon="inline-start" />
                    {approved}
                  </Badge>
                ) : (
                  <Badge key="review">{inReview}</Badge>
                )}
              </CardAction>
            </CardHeader>

            <CardContent className="flex min-h-0 flex-1 gap-stack py-(--card-spacing)">
              {/* The versions, newest first, as vertical line Tabs; version 3 opens on the first beat */}
              <Tabs
                value={beat >= BEAT.opened ? "3" : "2"}
                orientation="vertical"
                className="hidden w-48 shrink-0 @2xl:flex"
              >
                <TabsList variant="line" className="w-full">
                  {versions.map(({ id, meta }) => (
                    <TabsTrigger key={id} value={id} className="h-auto flex-col items-start gap-0 py-1.5">
                      <span>
                        {version} {id}
                      </span>
                      <span className="text-caption font-normal text-muted-foreground">
                        {id === "3" && isApproved ? `${approved} · ${today}` : meta}
                      </span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              <Separator orientation="vertical" className="hidden @2xl:block" />

              <ReviewDetails beat={beat} />
            </CardContent>

            {/* Only the Owner decides (R21): send it back, or approve */}
            <CardFooter className="justify-end gap-inline">
              <Button variant="outline">
                <Undo2 data-icon="inline-start" />
                {content.sendBack}
              </Button>
              <Button className="marketing-press" data-pressed={beat === BEAT.pressed ? "" : undefined}>
                <Check data-icon="inline-start" />
                {content.approve}
              </Button>
            </CardFooter>
          </ScreenCard>
        )
      }}
    </ScrollScene>
  )
}

/* Version 3: what changed since version 2, and the discussion about it */
function ReviewDetails({ beat }: { beat: number }) {
  const { changesTitle, changes, commentsTitle, thread } = REVIEW_SCENE_CONTENT

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-stack overflow-hidden">
      {/* Hidden on phone-width cards, so both comments fit */}
      <section className="hidden flex-col gap-inline @sm:flex">
        <h4 className="font-medium">{changesTitle}</h4>
        <ul className="flex flex-col gap-inline">
          {changes.map(({ kind, label, text }, index) => {
            const Icon = CHANGE_ICON[kind]
            return (
              <li
                key={text}
                className="marketing-reveal flex min-w-0 items-center gap-inline"
                data-shown={beat >= BEAT.changes ? "" : undefined}
                style={{ transitionDelay: `${index * CHANGE_STAGGER_MS}ms` }}
              >
                <Badge variant="secondary" className="shrink-0">
                  <Icon data-icon="inline-start" />
                  {label}
                </Badge>
                <span className="truncate text-muted-foreground">{text}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <Separator className="hidden @sm:block" />

      <section className="flex min-h-0 flex-col gap-inline">
        <h4 className="font-medium">{commentsTitle}</h4>
        <ul className="flex flex-col gap-stack">
          {thread.map(({ person, text }, index) => (
            <li
              key={person}
              className="marketing-reveal flex gap-inline"
              data-shown={beat >= (index === 0 ? BEAT.comment : BEAT.reply) ? "" : undefined}
            >
              <TeamAvatar person={person} />
              <span className="flex min-w-0 flex-col">
                <span className="font-medium">{MARKETING_TEAM[person].name}</span>
                <span className="text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
