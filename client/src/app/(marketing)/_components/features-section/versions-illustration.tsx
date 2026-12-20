"use client"

import { useRef } from "react"

import { BorderBeam } from "@/shared/components/animations/border-beam"
import Stack from "@/shared/components/animations/stack"
import { LineArt } from "@/shared/components/line-art"
import { useOnScreenMotion } from "@/shared/hooks/use-on-screen-motion"
import { Badge } from "@/shared/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"

const VERSIONS_ILLUSTRATION_CONTENT = {
  statusLabels: { review: "In review", approved: "Approved" },
  versions: [
    { number: 3, title: "Version 3", status: "review", caption: "Submitted today" },
    { number: 2, title: "Version 2", status: "approved", caption: "2 days ago" },
    { number: 1, title: "Version 1", status: "approved", caption: "Last week" },
  ],
} as const

type Version = (typeof VERSIONS_ILLUSTRATION_CONTENT.versions)[number]

/* The "In review" badge is the illustration's one primary accent (D22) */
const BADGE_VARIANT = { review: "default", approved: "outline" } as const

/*
 * Mini diagram on a 120×48 grid. Each node and edge first appears in the
 * version named by `since`, so the diagram grows from v1 to v3. Whatever a
 * version under review adds is dashed: proposed, not approved yet.
 */
const NODE = { width: 24, height: 12, radius: 3 }
const DIAGRAM = {
  nodes: [
    { x: 4, y: 18, since: 1 },
    { x: 48, y: 18, since: 1 },
    { x: 92, y: 4, since: 2 },
    { x: 92, y: 32, since: 3 },
  ],
  edges: [
    { from: [28, 24], to: [48, 24], since: 1 },
    { from: [72, 24], to: [92, 10], since: 2 },
    { from: [72, 24], to: [92, 38], since: 3 },
  ],
} as const

/* Stack settings (ADR-0029): a deck with the newest version in front */
const DECK = {
  layout: "deck",
  visible: 3,
  spread: 0.5, // each older sheet sits 16px higher
  depth: 0.5, // and 5% smaller
  radius: "var(--radius-xl)", // the shadcn Card's rounded-xl
  autoplayDelay: 3000, // the front sheet tucks to the back every 3s
  exit: "tuck", // behind the pile, not flung out over the card (Coordify Stack change 6)
} as const

function VersionDiagram({ version, inReview }: { version: number; inReview: boolean }) {
  const dash = (since: number) => (inReview && since === version ? "3 3" : undefined)

  return (
    <LineArt viewBox="0 0 120 48" className="size-full">
      {DIAGRAM.edges
        .filter(({ since }) => since <= version)
        .map(({ from, to, since }) => (
          <line
            key={`${from}-${to}`}
            x1={from[0]}
            y1={from[1]}
            x2={to[0]}
            y2={to[1]}
            strokeDasharray={dash(since)}
          />
        ))}
      {DIAGRAM.nodes
        .filter(({ since }) => since <= version)
        .map(({ x, y, since }) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={NODE.width}
            height={NODE.height}
            rx={NODE.radius}
            strokeDasharray={dash(since)}
          />
        ))}
    </LineArt>
  )
}

/* "In review" border beam (Magic UI BorderBeam, ADR-0030): one lap every 3s */
const REVIEW_BEAM = { size: 60, duration: 3 } as const

/*
 * One version sheet: a stock shadcn Card (shadcn first). Only the front sheet
 * shows its content; the older ones peek out as bare card edges
 * (.features-version-sheet, keyed off Stack's data-top). A sheet in review
 * carries a border beam, so the beam too shows only while it's in front.
 */
function VersionSheet({ number, title, status, caption, beam }: Version & { beam: boolean }) {
  return (
    <Card size="sm" className="features-version-sheet h-full">
      {beam && status === "review" && <BorderBeam {...REVIEW_BEAM} />}
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{caption}</CardDescription>
        <CardAction>
          <Badge variant={BADGE_VARIANT[status]}>{VERSIONS_ILLUSTRATION_CONTENT.statusLabels[status]}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="marketing-panel-content">
        <VersionDiagram version={number} inReview={status === "review"} />
      </CardContent>
    </Card>
  )
}

/**
 * Versions card illustration (ADR-0029): a deck of version sheets. Every 3s the
 * front sheet drops behind the pile and the next one comes forward, so the versions cycle
 * v3 → v2 → v1. It runs only while on screen, and stays still under reduced motion.
 */
export function VersionsIllustration() {
  const ref = useRef<HTMLDivElement>(null)
  // The deck mounts the first time it's seen, so its sheets fan out as the card appears
  const { running, seen } = useOnScreenMotion(ref)

  return (
    // inert: Stack's root takes keyboard focus, and nothing in a decorative illustration may (ADR-0029)
    <div ref={ref} inert className="features-versions">
      {seen && (
        <Stack
          {...DECK}
          cards={VERSIONS_ILLUSTRATION_CONTENT.versions.map((version) => (
            <VersionSheet key={version.number} {...version} beam={running} />
          ))}
          autoplay={running}
        />
      )}
    </div>
  )
}
