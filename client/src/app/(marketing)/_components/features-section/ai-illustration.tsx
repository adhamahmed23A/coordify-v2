"use client"

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"

import { AnimatedBeam } from "@/shared/components/animations/animated-beam"
import BlurText from "@/shared/components/animations/blur-text"
import LatticeLoader from "@/shared/components/animations/lattice-loader"
import { LineArt } from "@/shared/components/line-art"
import { useOnScreenMotion } from "@/shared/hooks/use-on-screen-motion"
import { MOTION } from "@/shared/lib/motion"
import { cn } from "@/shared/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/tabs"

import { AiAvatar } from "../ai-avatar"
import { MARKETING_AI_STREAM, MARKETING_AI_THINKING_LOADER, MARKETING_AI_THINKING_MS } from "../../constants/marketing-ai-voice-constants"

/*
 * The four things the engineer-side AI does (R22), in the order they play.
 * Explain turns the technical line into plain words: it's the card's main moment.
 */
const AI_ILLUSTRATION_CONTENT = {
  title: "AI assistant",
  thinking: "Thinking",
  modes: [
    { label: "Draft", context: "From: Requirements chat", result: "Drafted 3 services from the requirements." },
    { label: "Suggest", context: "On: Bookings → Reminders", result: "Add a queue so reminders survive restarts." },
    { label: "Review", context: "On: Payments", result: "No retry path when a payment fails." },
    {
      label: "Explain",
      context: "POST /bookings → queue → reminder",
      result: "When someone books, the app schedules a reminder for the day before.",
    },
  ],
  nodes: { bookings: "Bookings", queue: "Queue", reminders: "Reminders", payments: "Payments" },
} as const

type Mode = "draft" | "suggest" | "review" | "explain"
const MODES: Mode[] = ["draft", "suggest", "review", "explain"]
const EXPLAIN = MODES.indexOf("explain")

/*
 * The script of one mode: the step pill moves to it and its context line
 * appears → the AI thinks → its answer streams in and the diagram changes with
 * it → hold → the next mode. Explain, the main moment, holds longest.
 */
const MODE_MS: Record<Mode, number> = { draft: 4000, suggest: 4000, review: 4000, explain: 5500 }
type Phase = "thinking" | "answer"

/*
 * Mini diagram on a 232×64 grid: four labeled nodes. Bookings, Reminders and
 * Payments are the drafted design; the Queue is the AI's suggestion, used by
 * Explain. The Queue sits in the top row with Reminders, so no edge crosses it.
 */
const NODE = { width: 56, height: 18, radius: 4, label: 8 }
const NODES = {
  bookings: { x: 4, y: 23 },
  queue: { x: 82, y: 4 },
  reminders: { x: 160, y: 4 },
  payments: { x: 160, y: 42 },
}
const EDGES = {
  bookingsPayments: { from: [60, 32], to: [160, 51] },
  bookingsReminders: { from: [60, 32], to: [160, 13] },
  bookingsQueue: { from: [60, 32], to: [82, 13] },
  queueReminders: { from: [138, 13], to: [160, 13] },
}
const ALERT = { cx: 225, cy: 51, r: 5 }

type NodeId = keyof typeof NODES
type Mark = NodeId | keyof typeof EDGES | "alert"
/* A mark's look in one state. A mark missing from a state is hidden (opacity 0) */
type MarkState = { opacity?: number; strong?: boolean; dashed?: boolean }
/* "empty" is the blank canvas while the AI thinks about a new draft */
type DiagramState = Mode | "empty"

const DIM = 0.4
const DIAGRAM_STATES: Record<DiagramState, Partial<Record<Mark, MarkState>>> = {
  empty: {},
  // The drafted design draws in, one mark after another
  draft: { bookings: {}, reminders: {}, payments: {}, bookingsPayments: {}, bookingsReminders: {} },
  // The proposed queue appears dashed, taking over the direct Bookings → Reminders edge
  suggest: {
    bookings: {},
    reminders: {},
    payments: {},
    bookingsPayments: {},
    queue: { strong: true, dashed: true },
    bookingsQueue: { strong: true, dashed: true },
    queueReminders: { strong: true, dashed: true },
  },
  // Payments is flagged; everything else steps back
  review: {
    bookings: { opacity: DIM },
    queue: { opacity: DIM },
    reminders: { opacity: DIM },
    payments: { strong: true },
    bookingsPayments: { opacity: DIM },
    bookingsQueue: { opacity: DIM },
    queueReminders: { opacity: DIM },
    alert: { strong: true },
  },
  // The reminder path through the queue is the one being explained
  explain: {
    bookings: { strong: true },
    queue: { strong: true },
    reminders: { strong: true },
    payments: { opacity: DIM },
    bookingsQueue: { strong: true },
    queueReminders: { strong: true },
    bookingsPayments: { opacity: DIM },
  },
}

/* Draft's draw-in order: each step starts MOTION.stagger (100ms) later */
const DRAFT_ORDER: Partial<Record<Mark, number>> = {
  bookings: 0,
  reminders: 1,
  payments: 2,
  bookingsPayments: 3,
  bookingsReminders: 3,
}

function markProps(mark: Mark, state: DiagramState) {
  const look = DIAGRAM_STATES[state][mark]
  const drawingIn = state === "draft" && look !== undefined
  const style: CSSProperties = {
    opacity: look ? (look.opacity ?? 1) : 0,
    animationDelay: drawingIn ? `${(DRAFT_ORDER[mark] ?? 0) * MOTION.stagger}s` : undefined,
  }

  return {
    className: cn(look?.strong && "text-foreground", drawingIn && "marketing-appear"),
    style,
    strokeDasharray: look?.dashed ? "3 3" : undefined,
  }
}

/*
 * Explain's data-flow beam (Magic UI AnimatedBeam, ADR-0030). Both segments share
 * one timing, and the beam's light sweeps across the diagram's width, so it
 * reads as one pulse flowing Bookings → Queue → Reminders. Our own edges are
 * already drawn, so the beam's base path is off (pathOpacity 0). A slightly
 * wider beam (2.5px over the 1.5px edge) keeps the pulse easy to see.
 */
const BEAM = { duration: 3, repeatDelay: 0.4, pathWidth: 2.5, pathOpacity: 0 } as const

/* Invisible anchor points on the explained edges, in diagram units */
const BEAM_ANCHORS = {
  bookingsOut: [60, 32],
  queueIn: [82, 13],
  queueOut: [138, 13],
  remindersIn: [160, 13],
} as const

function ModeDiagram({ state, flowing }: { state: DiagramState; flowing: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const beamBoxRef = useRef<HTMLDivElement>(null)
  const bookingsOut = useRef<SVGCircleElement>(null)
  const queueIn = useRef<SVGCircleElement>(null)
  const queueOut = useRef<SVGCircleElement>(null)
  const remindersIn = useRef<SVGCircleElement>(null)
  const anchors = { bookingsOut, queueIn, queueOut, remindersIn }

  /*
   * The beam's light sweeps across its container's width, so the beams get a box
   * that spans exactly the explained path (Bookings' edge → Reminders' edge).
   * The whole sweep then runs along the path instead of mostly beside it.
   */
  const [beamBox, setBeamBox] = useState<CSSProperties | null>(null)
  useEffect(() => {
    const container = containerRef.current
    if (!flowing || !container) return

    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = container.getBoundingClientRect()
        const start = bookingsOut.current?.getBoundingClientRect()
        const end = remindersIn.current?.getBoundingClientRect()
        if (start && end) setBeamBox({ left: start.left - box.left, width: end.left - start.left })
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [flowing])

  return (
    <div ref={containerRef} className="features-ai-diagram">
      <DiagramMarks state={state}>
        {(Object.keys(BEAM_ANCHORS) as (keyof typeof BEAM_ANCHORS)[]).map((id) => (
          <circle key={id} ref={anchors[id]} cx={BEAM_ANCHORS[id][0]} cy={BEAM_ANCHORS[id][1]} r={0} />
        ))}
      </DiagramMarks>
      {flowing && beamBox && (
        <div ref={beamBoxRef} className="pointer-events-none absolute inset-y-0" style={beamBox}>
          <AnimatedBeam containerRef={beamBoxRef} fromRef={bookingsOut} toRef={queueIn} {...BEAM} />
          <AnimatedBeam containerRef={beamBoxRef} fromRef={queueOut} toRef={remindersIn} {...BEAM} />
        </div>
      )}
    </div>
  )
}

function DiagramMarks({ state, children }: { state: DiagramState; children: ReactNode }) {
  return (
    <LineArt viewBox="0 0 232 64" className="size-full">
      {(Object.keys(EDGES) as (keyof typeof EDGES)[]).map((id) => {
        const { from, to } = EDGES[id]
        return <line key={id} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} {...markProps(id, state)} />
      })}
      {(Object.keys(NODES) as NodeId[]).map((id) => {
        const { x, y } = NODES[id]
        return (
          // The node and its label change together; the label is filled text, not line art
          <g key={id} {...markProps(id, state)}>
            <rect x={x} y={y} width={NODE.width} height={NODE.height} rx={NODE.radius} />
            <text
              x={x + NODE.width / 2}
              y={y + NODE.height / 2}
              className="fill-current stroke-none"
              fontSize={NODE.label}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {AI_ILLUSTRATION_CONTENT.nodes[id]}
            </text>
          </g>
        )
      })}
      {/* Review's flag: the circle-alert glyph, drawn in the same line style */}
      <g {...markProps("alert", state)}>
        <circle cx={ALERT.cx} cy={ALERT.cy} r={ALERT.r} />
        <line x1={ALERT.cx} y1={ALERT.cy - 2.5} x2={ALERT.cx} y2={ALERT.cy + 0.5} />
        <line x1={ALERT.cx} y1={ALERT.cy + 2.5} x2={ALERT.cx} y2={ALERT.cy + 2.5} />
      </g>
      {children}
    </LineArt>
  )
}

/*
 * The mode row: Draft · Suggest · Review · Explain, as the app's own shadcn
 * Tabs in the line style (design-system § 10, as in How it works), switched
 * by the script. Neutral, so the primary accent is left to the AI's thinking
 * cells and Explain's beam (D22). The illustration is inert, so the tabs
 * never take focus or clicks.
 */
function ModeSteps({ active }: { active: number }) {
  const { modes } = AI_ILLUSTRATION_CONTENT
  return (
    <Tabs value={modes[active].label}>
      <TabsList variant="line">
        {modes.map(({ label }) => (
          <TabsTrigger key={label} value={label}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

/**
 * AI-for-engineers card illustration (ADR-0029, ADR-0030): an AI assistant
 * panel that walks through Draft → Suggest → Review → Explain. For each mode
 * the step pill slides over and the context line appears, the AI thinks, then
 * its answer streams in word by word (the same AI voice as the chat card,
 * ai-voice.ts) while the labeled diagram shows the mode acting on the design.
 * It runs only while on screen (the current mode starts again on return) and
 * shows a still Explain frame under reduced motion.
 */
export function AiIllustration() {
  const { title, thinking, modes } = AI_ILLUSTRATION_CONTENT
  const ref = useRef<HTMLDivElement>(null)
  const [modeIndex, setModeIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>("thinking")

  // Leaving the screen restarts the current mode, so it plays from the top when it's back
  const { reducedMotion, running } = useOnScreenMotion(ref, { onStop: () => setPhase("thinking") })

  const index = reducedMotion ? EXPLAIN : modeIndex
  const mode = MODES[index]
  const answered = reducedMotion || phase === "answer"

  // thinking → answer after MARKETING_AI_THINKING_MS; the next mode starts MODE_MS after this one did
  useEffect(() => {
    if (!running) return
    const timer =
      phase === "thinking"
        ? window.setTimeout(() => setPhase("answer"), MARKETING_AI_THINKING_MS)
        : window.setTimeout(() => {
            setModeIndex((current) => (current + 1) % MODES.length)
            setPhase("thinking")
          }, MODE_MS[mode] - MARKETING_AI_THINKING_MS)
    return () => window.clearTimeout(timer)
  }, [running, phase, mode])

  // While the AI thinks, the diagram still shows the previous mode; a new draft starts from a blank canvas
  const diagram: DiagramState = answered ? mode : index === 0 ? "empty" : MODES[index - 1]
  const { context, result } = modes[index]

  return (
    <div ref={ref} className="h-full">
      <Card size="sm" className="marketing-frameless">
        <CardHeader>
          <CardTitle className="flex items-center gap-inline">
            <AiAvatar />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="marketing-panel-content-stacked">
          <ModeSteps active={index} />
          <div className="flex flex-col gap-1">
            <p
              key={`context-${index}`}
              className={cn(
                "text-caption text-muted-foreground",
                mode === "explain" && "font-mono",
                !reducedMotion && "marketing-appear",
              )}
            >
              {context}
            </p>
            <div className="min-h-9 text-caption">
              {reducedMotion ? (
                <p>{result}</p>
              ) : answered ? (
                <BlurText key={`answer-${index}`} text={result} {...MARKETING_AI_STREAM} />
              ) : (
                <LatticeLoader label={thinking} {...MARKETING_AI_THINKING_LOADER} />
              )}
            </div>
          </div>
          <ModeDiagram state={diagram} flowing={running && answered && mode === "explain"} />
        </CardContent>
      </Card>
    </div>
  )
}
