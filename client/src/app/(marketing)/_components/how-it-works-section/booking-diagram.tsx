import type { CSSProperties, ReactNode } from "react"
import { Clock, Database, Layers, Monitor, Server, type LucideIcon } from "lucide-react"

import { MOTION } from "@/shared/lib/motion"
import { cn } from "@/shared/lib/utils"
import { Card, CardContent } from "@/shared/ui/card"

import { MARKETING_TEAM, type Person } from "../../constants/marketing-team-constants"

/* The table booking app's architecture: the diagram the team designs (step 3) and reviews (step 4) */
const BOOKING_DIAGRAM_CONTENT = {
  nodes: {
    web: "Web app",
    api: "Bookings API",
    db: "Postgres",
    queue: "Queue",
    worker: "Reminder job",
  },
} as const

export type NodeId = keyof typeof BOOKING_DIAGRAM_CONTENT.nodes

/*
 * Each element type's palette slot (design-system § 3.3, D7): its icon tile
 * takes the slot's bg / border / fg (.marketing-node-tile). The type → slot mapping
 * is open item O1; this one is for the landing illustration only.
 */
type DiagramSlot = "cyan" | "blue" | "green" | "amber" | "orange"

/*
 * Positions in px on the 30rem × 14rem (480 × 224) stage (.how-stage). Each
 * node is placed by its center and is as wide as its label, so edges run
 * center to center and the opaque nodes cover their ends. The bottom-left
 * corner stays free for a floating toolbar or caption.
 */
export const NODES: Record<NodeId, { x: number; y: number; Icon: LucideIcon; slot: DiagramSlot }> = {
  web: { x: 72, y: 44, Icon: Monitor, slot: "cyan" },
  api: { x: 240, y: 44, Icon: Server, slot: "blue" },
  db: { x: 404, y: 44, Icon: Database, slot: "green" },
  queue: { x: 240, y: 164, Icon: Layers, slot: "amber" },
  worker: { x: 404, y: 164, Icon: Clock, slot: "orange" },
}

const EDGES = [
  { axis: "x", x: 72, y: 44, length: 168 }, // Web app → Bookings API
  { axis: "x", x: 240, y: 44, length: 164 }, // Bookings API → Postgres
  { axis: "y", x: 240, y: 44, length: 120 }, // Bookings API → Queue
  { axis: "x", x: 240, y: 164, length: 164 }, // Queue → Reminder job
] as const

/* The order the AI drafts the nodes in: each one appears MOTION.stagger (100ms) after the last */
const NODE_ORDER: NodeId[] = ["web", "api", "db", "queue", "worker"]

/* The edges draw in one after another, MOTION.stagger (100ms) apart */
const EDGE_STAGGER_MS = MOTION.stagger * 1000

type BookingDiagramProps = {
  /** The nodes are on the stage. They appear one by one as this turns on */
  nodes: boolean
  /** The edges are drawn. They draw in one after another as this turns on */
  edges: boolean
  /** A teammate has this node selected (outline in their presence color) */
  selected?: { node: NodeId; person: Person }
  /** This node gets the live-change highlight */
  highlight?: NodeId
  /** Laid over the diagram, in stage px: cursors, a toolbar, comments */
  children?: ReactNode
}

/**
 * The booking app's diagram on the How it works canvas (ADR-0034): five
 * shadcn Card nodes on a fixed stage, scaled to the card (.how-stage), over
 * the static dot grid. Edges are 1.5px lines that draw in by scaling (D22, D12).
 */
export function BookingDiagram({ nodes, edges, selected, highlight, children }: BookingDiagramProps) {
  return (
    <div className="relative @container min-h-0 flex-1 overflow-hidden">
      <div className="marketing-canvas-dots" />
      <div className="how-stage text-muted-foreground">
        {EDGES.map(({ axis, x, y, length }, index) => {
          const style: CSSProperties =
            axis === "x" ? { left: x, top: y, width: length } : { left: x, top: y, height: length }
          style.transitionDelay = `${index * EDGE_STAGGER_MS}ms`
          return <span key={index} className="how-edge" data-axis={axis} data-drawn={edges ? "" : undefined} style={style} />
        })}

        {nodes &&
          NODE_ORDER.map((id, index) => {
            const { x, y, Icon, slot } = NODES[id]
            const selectedBy = selected?.node === id ? selected.person : undefined
            return (
              <Card
                key={id}
                size="sm"
                className={cn(
                  "absolute w-max py-1.5 text-foreground",
                  selectedBy && ["outline-2 outline-offset-2", MARKETING_TEAM[selectedBy].outline],
                  "marketing-appear",
                )}
                style={{
                  left: x,
                  top: y,
                  translate: "-50% -50%",
                  animationDelay: `${index * MOTION.stagger}s`,
                }}
              >
                {/* A diagram node as the app draws it: palette slot + icon + label (design-system § 10) */}
                <CardContent className="flex items-center gap-inline">
                  <span className="marketing-node-tile" data-slot-color={slot}>
                    <Icon />
                  </span>
                  <span className="whitespace-nowrap">{BOOKING_DIAGRAM_CONTENT.nodes[id]}</span>
                </CardContent>
                {/* Live-change highlight: a teammate's change tints the node, then fades (design-system § 8) */}
                {highlight === id && <span className="marketing-live" />}
              </Card>
            )
          })}

        {children}
      </div>
    </div>
  )
}
