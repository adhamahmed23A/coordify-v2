"use client"

import { useRef, type CSSProperties } from "react"
import { Clock, Database, Layers, Monitor, Server, type LucideIcon } from "lucide-react"

import { FollowerPointerCard } from "@/shared/components/animations/following-pointer"
import { cn } from "@/shared/lib/utils"
import { AvatarGroup } from "@/shared/ui/avatar"
import { Card, CardContent } from "@/shared/ui/card"

import { PresenceCursor, type Point } from "../presence-cursor"
import { TeamAvatar } from "../team-avatar"
import { MARKETING_SCRIPT_FADE_MS } from "../../constants/marketing-script-constants"
import { MARKETING_TEAM } from "../../constants/marketing-team-constants"
import { useBeatScript } from "../../hooks/use-beat-script"

const CANVAS_ILLUSTRATION_CONTENT = {
  nodes: {
    web: "Web app",
    api: "Bookings API",
    db: "Postgres",
    worker: "Reminder job",
    queue: "Queue",
  },
  // Your own cursor's label while it's over the canvas (Aceternity Following Pointer, ADR-0030)
  you: "You",
} as const

type NodeId = keyof typeof CANVAS_ILLUSTRATION_CONTENT.nodes
/* The two engineers editing the canvas: Maya and Leo from the landing team (team.ts), each shown by name + presence color (D18) */
const PEOPLE = ["maya", "leo"] as const
type Person = (typeof PEOPLE)[number]

/*
 * The diagram, in px on the 34rem × 15rem (544 × 240) stage. Each node is
 * placed by its center and is as wide as its label (owner, 2026-12-12), so
 * edges run center to center and the opaque nodes cover their ends.
 */
/* Each node's icon tile takes its element type's palette slot (.marketing-node-tile), as in How it works */
const NODES: Record<NodeId, { x: number; y: number; Icon: LucideIcon; slot: string }> = {
  web: { x: 80, y: 51, Icon: Monitor, slot: "cyan" },
  api: { x: 272, y: 51, Icon: Server, slot: "blue" },
  db: { x: 464, y: 51, Icon: Database, slot: "green" },
  worker: { x: 272, y: 163, Icon: Clock, slot: "orange" },
  queue: { x: 464, y: 203, Icon: Layers, slot: "amber" },
}
const EDGES = {
  webApi: { axis: "x", x: 80, y: 51, length: 192 },
  apiDb: { axis: "x", x: 272, y: 51, length: 192 },
  apiWorker: { axis: "y", x: 272, y: 51, length: 112 },
  workerQueue: { axis: "x", x: 272, y: 203, length: 192 },
} as const

/* Leo drags the Reminder job down; its edge stretches with it (transform only) */
const DRAG_Y = 40
const STRETCH = (EDGES.apiWorker.length + DRAG_Y) / EDGES.apiWorker.length

/*
 * The co-editing script (ADR-0029), about 11s per round. Each beat lasts `ms`,
 * then the next one starts. After "fading" the stage remounts in its starting layout.
 */
const SCRIPT = [
  { beat: "idle", ms: 500 },
  { beat: "mayaMoves", ms: 900 }, // Maya's cursor glides to Bookings API
  { beat: "mayaSelects", ms: 600 }, // and selects it
  { beat: "leoMoves", ms: 900 }, // Leo's cursor glides to Reminder job
  { beat: "leoDrags", ms: 600 }, // and drags it down
  { beat: "leoDropped", ms: 1000 }, // live-change highlight on the moved node
  { beat: "mayaPulls", ms: 900 }, // Maya pulls a new (dashed) edge out of Reminder job
  { beat: "queueAdded", ms: 2100 }, // a Queue node appears at its end, highlighted
  { beat: "settle", ms: 3000 }, // Maya deselects, both cursors rest
  { beat: "fading", ms: MARKETING_SCRIPT_FADE_MS }, // matches the stage's CSS fade
] as const

type Beat = (typeof SCRIPT)[number]["beat"]

/* Where each cursor's tip is, from a beat onwards (later entries win) */
const CURSOR_PATH: Record<Person, { from: Beat; at: Point }[]> = {
  maya: [
    { from: "idle", at: [60, 210] },
    { from: "mayaMoves", at: [300, 60] },
    { from: "mayaPulls", at: [470, 210] },
    { from: "settle", at: [440, 226] },
  ],
  leo: [
    { from: "idle", at: [470, 120] },
    { from: "leoMoves", at: [290, 168] },
    { from: "leoDrags", at: [290, 168 + DRAG_Y] },
    { from: "settle", at: [180, 222] },
  ],
}

/* Under reduced motion: one still frame with the edits made and Maya's selection on */
const STILL_BEAT = "queueAdded" satisfies Beat

function CanvasNode({
  id,
  selectedBy,
  offsetY = 0,
  highlight = false,
  pop = false,
}: {
  id: NodeId
  selectedBy?: Person
  offsetY?: number
  highlight?: boolean
  pop?: boolean
}) {
  const { x, y, Icon, slot } = NODES[id]
  return (
    <Card
      size="sm"
      className={cn(
        "absolute w-max py-2 transition-[translate] duration-(--canvas-drag) ease-out",
        selectedBy && ["outline-2 outline-offset-2", MARKETING_TEAM[selectedBy].outline],
        pop && "features-canvas-pop",
      )}
      style={{ left: x, top: y, translate: `-50% calc(-50% + ${offsetY}px)` }}
    >
      <CardContent className="flex items-center gap-inline">
        <span className="marketing-node-tile" data-slot-color={slot}>
          <Icon />
        </span>
        <span className="whitespace-nowrap">{CANVAS_ILLUSTRATION_CONTENT.nodes[id]}</span>
      </CardContent>
      {/* Live-change highlight: a teammate's change tints the item, then fades (design-system § 8) */}
      {highlight && <span className="marketing-live" />}
    </Card>
  )
}

function CanvasEdge({
  edge,
  stretch = 1,
  dashed = false,
  hidden = false,
}: {
  edge: keyof typeof EDGES
  stretch?: number
  dashed?: boolean
  hidden?: boolean
}) {
  const { axis, x, y, length } = EDGES[edge]
  const style: CSSProperties =
    axis === "x"
      ? { left: x, top: y, width: length }
      : { left: x, top: y, height: length, scale: `1 ${stretch}` }
  if (hidden) style.opacity = 0

  return (
    <span
      className={cn("features-canvas-edge", axis === "x" ? "border-t-[1.5px]" : "origin-top border-l-[1.5px]")}
      data-dashed={dashed ? "" : undefined}
      style={style}
    />
  )
}

function CanvasStage({
  reached,
  dragging,
  still,
  fading,
}: {
  /** Whether the script is at a beat or past it (useBeatScript) */
  reached: (beat: Beat) => boolean
  /** Leo is dragging the Reminder job */
  dragging: boolean
  still: boolean
  fading: boolean
}) {
  const cursorAt = (person: Person) =>
    CURSOR_PATH[person].filter(({ from }) => reached(from)).at(-1)?.at ?? CURSOR_PATH[person][0].at

  const selected = reached("mayaSelects") && !reached("settle")
  const workerMoved = reached("leoDrags")
  const queueShown = reached("queueAdded")

  return (
    <div className={cn("features-canvas-stage", !still && "marketing-appear")} data-fading={fading ? "" : undefined}>
      <CanvasEdge edge="webApi" />
      <CanvasEdge edge="apiDb" />
      <CanvasEdge edge="apiWorker" stretch={workerMoved ? STRETCH : 1} />
      <CanvasEdge edge="workerQueue" hidden={!reached("mayaPulls")} dashed={!queueShown} />

      <CanvasNode id="web" />
      <CanvasNode id="api" selectedBy={selected ? "maya" : undefined} />
      <CanvasNode id="db" />
      <CanvasNode id="worker" offsetY={workerMoved ? DRAG_Y : 0} highlight={!still && reached("leoDropped")} />
      {queueShown && <CanvasNode id="queue" highlight={!still} pop={!still} />}

      <PresenceCursor person="leo" at={cursorAt("leo")} dragging={dragging} />
      <PresenceCursor person="maya" at={cursorAt("maya")} />
    </div>
  )
}

/**
 * Live canvas card illustration (ADR-0029): a dot-grid canvas where two
 * teammates edit a small diagram. Maya selects a node and adds a Queue, Leo
 * drags a node, and each change gets the live-change highlight. The script runs
 * only while on screen (it restarts on return) and shows a still frame under
 * reduced motion. The dot grid underneath is static.
 */
export function CanvasIllustration() {
  const ref = useRef<HTMLDivElement>(null)
  // Each round remounts the stage (keyed on round), so it starts again from the original layout
  const { reducedMotion, step, reached, round } = useBeatScript(ref, SCRIPT, STILL_BEAT)

  const canvas = (
    <div ref={ref} className="features-canvas">
      {/* The canvas grid: static dots, drawn in CSS, so they never compete with the cursors */}
      <div className="marketing-canvas-dots" />
      <CanvasStage
        key={round}
        reached={reached}
        dragging={step.beat === "leoDrags"}
        still={reducedMotion}
        fading={step.beat === "fading"}
      />
      {/* The two engineers, as the app shows people: an Avatar with a presence ring (as in How it works) */}
      <AvatarGroup className="absolute top-3 right-3">
        {PEOPLE.map((person) => (
          <TeamAvatar key={person} person={person} />
        ))}
      </AvatarGroup>
    </div>
  )

  // Over the canvas, your cursor becomes a third presence cursor, "You" (not under reduced motion)
  if (reducedMotion) return canvas
  return (
    <FollowerPointerCard title={CANVAS_ILLUSTRATION_CONTENT.you} className="h-full [--pointer-color:var(--presence-7)]">
      {canvas}
    </FollowerPointerCard>
  )
}
