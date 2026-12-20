"use client"

import type { CSSProperties, ReactNode } from "react"
import { Eye, FileText, Image as ImageIcon, Paperclip, SendHorizontal } from "lucide-react"

import BlurText from "@/shared/components/animations/blur-text"
import LatticeLoader from "@/shared/components/animations/lattice-loader"
import { ScrollScene } from "@/shared/components/animations/scroll-scene"
import { MOTION } from "@/shared/lib/motion"
import { Badge } from "@/shared/ui/badge"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/shared/ui/input-group"

import { MARKETING_PROJECT_NAME } from "../../constants/marketing-project-constants"
import { MARKETING_AI_STREAM, MARKETING_AI_THINKING_LOADER } from "../../constants/marketing-ai-voice-constants"
import { MARKETING_TEAM } from "../../constants/marketing-team-constants"
import { AiAvatar } from "../ai-avatar"
import { TeamAvatar } from "../team-avatar"
import { ScreenCard } from "../screen-card"

/*
 * Step 2 (J2): Nora describes the project to the AI chat and attaches files.
 * The transcript is the requirements (R12, R24, R26): engineers read the
 * conversation itself, and the phrases that matter are marked.
 */
const DESCRIBE_SCENE_CONTENT = {
  title: "Requirements chat",
  project: MARKETING_PROJECT_NAME,
  composer: "Message the AI…",
  attach: "Attach",
  send: "Send",
  thinking: "Thinking",
  files: [
    { name: "brief.pdf", meta: "2 pages", kind: "document" },
    { name: "booking-flow.png", meta: "Flow sketch", kind: "image" },
  ],
  opened: "opened the requirements",
  justNow: "just now",
} as const

type Segment = { text: string; mark?: boolean }

const NORA_FIRST: Segment[] = [
  { text: "Guests should " },
  { text: "book a table online", mark: true },
  { text: " and get " },
  { text: "a reminder the day before", mark: true },
  { text: "." },
]
const AI_REPLY = "Got it. Should staff approve each booking, or is it confirmed right away?"
const NORA_SECOND: Segment[] = [{ text: "Confirmed right away, but " }, { text: "managers can cancel", mark: true }, { text: "." }]

/*
 * The beats, as points of the scroll (ScrollScene): Nora's message with her
 * files → the AI thinks → it answers → Nora answers → the phrases that matter
 * are marked → Maya, an engineer, opens the requirements.
 */
const BEATS = [0.22, 0.34, 0.44, 0.56, 0.66, 0.78] as const
const BEAT = { nora: 1, thinking: 2, reply: 3, noraAgain: 4, marked: 5, opened: 6 } as const

/* Marked phrases are swept one after another, MOTION.stagger (100ms) apart */
const MARK_STAGGER_MS = MOTION.stagger * 1000

/* A marked phrase: a --primary highlighter bar sweeps under it once `on` (.how-mark, a CSS scale transition) */
function Marked({ on, nth, children }: { on: boolean; nth: number; children: ReactNode }) {
  return (
    <span
      className="how-mark"
      data-on={on ? "" : undefined}
      style={{ "--mark-delay": `${nth * MARK_STAGGER_MS}ms` } as CSSProperties}
    >
      {children}
    </span>
  )
}

function NoraMessage({ segments, marked, children }: { segments: Segment[]; marked: boolean; children?: ReactNode }) {
  let nth = 0
  return (
    <li className="marketing-appear flex flex-col items-end gap-inline">
      {/* Nora is the one chatting (her avatar is in the header), so her messages carry no avatar, as in any chat */}
      <div className="flex max-w-4/5 items-end">
        <p className="rounded-lg bg-secondary px-3 py-2 text-secondary-foreground">
          {segments.map((segment, part) =>
            segment.mark ? (
              <Marked key={part} on={marked} nth={nth++}>
                {segment.text}
              </Marked>
            ) : (
              <span key={part}>{segment.text}</span>
            ),
          )}
        </p>
      </div>
      {children}
    </li>
  )
}

/* An attached file, as the chat shows it: a small shadcn Card with its icon, name and size */
function Attachment({ name, meta, kind }: (typeof DESCRIBE_SCENE_CONTENT.files)[number]) {
  const Icon = kind === "document" ? FileText : ImageIcon
  return (
    <Card size="sm" className="w-fit py-2">
      <CardContent className="flex items-center gap-inline">
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <span className="flex flex-col">
          <span className="font-medium">{name}</span>
          <span className="text-caption text-muted-foreground">{meta}</span>
        </span>
      </CardContent>
    </Card>
  )
}

/**
 * How it works, step 2 (ADR-0035): the Requirements chat screen, built from
 * the app's own components (shadcn Card, Badge, Avatar, InputGroup). As it
 * scrolls past, the conversation plays forward (and back when you scroll up):
 * Nora writes and attaches her files, the AI thinks and asks a question, Nora
 * answers, the phrases that matter are marked, and a notification shows Maya
 * opening the requirements. Under reduced motion it shows the whole exchange.
 */
export function DescribeScene() {
  const { title, project, composer, attach, send, thinking, files, opened, justNow } = DESCRIBE_SCENE_CONTENT

  return (
    <ScrollScene beats={BEATS} className="how-screen">
      {(beat) => (
        <ScreenCard className="relative">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-inline">
              <TeamAvatar person="nora" />
              {title}
            </CardTitle>
            <CardAction className="hidden @sm:block">
              <Badge variant="outline">{project}</Badge>
            </CardAction>
          </CardHeader>

          <CardContent className="relative min-h-0 flex-1">
            {/* The app's notification: a floating panel (surface-raised + border-strong, D15) */}
            {beat >= BEAT.opened && (
              <Card size="sm" className="how-toast">
                <CardContent className="flex items-center gap-inline">
                  <TeamAvatar person="maya" />
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{MARKETING_TEAM.maya.name}</span>{" "}
                    <span className="text-muted-foreground">{opened}</span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1 text-caption text-muted-foreground @sm:flex">
                    <Eye className="size-3.5" />
                    {justNow}
                  </span>
                </CardContent>
              </Card>
            )}
            <ul className="how-chat">
              {beat >= BEAT.nora && (
                <NoraMessage segments={NORA_FIRST} marked={beat >= BEAT.marked}>
                  <div className="flex flex-wrap justify-end gap-inline">
                    {files.map((file) => (
                      <Attachment key={file.name} {...file} />
                    ))}
                  </div>
                </NoraMessage>
              )}
              {beat === BEAT.thinking && (
                <li className="flex items-center gap-inline text-muted-foreground">
                  <AiAvatar />
                  <LatticeLoader label={thinking} {...MARKETING_AI_THINKING_LOADER} />
                </li>
              )}
              {beat >= BEAT.reply && (
                <li className="flex items-start gap-inline">
                  <AiAvatar />
                  <div className="max-w-4/5 rounded-lg border px-3 py-2">
                    <BlurText text={AI_REPLY} {...MARKETING_AI_STREAM} />
                  </div>
                </li>
              )}
              {beat >= BEAT.noraAgain && <NoraMessage segments={NORA_SECOND} marked={beat >= BEAT.marked} />}
            </ul>
          </CardContent>

          <div className="px-(--card-spacing)">
            <InputGroup>
              <InputGroupAddon>
                <InputGroupButton size="icon-xs" aria-label={attach}>
                  <Paperclip />
                </InputGroupButton>
              </InputGroupAddon>
              <InputGroupInput readOnly placeholder={composer} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" variant="default" aria-label={send}>
                  <SendHorizontal />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>

        </ScreenCard>
      )}
    </ScrollScene>
  )
}
