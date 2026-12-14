"use client"

import { useRef, useState, type ComponentType, type FocusEvent, type PointerEvent } from "react"
import { ChartColumn, ListChecks, MessagesSquare, Pause, Play, type LucideIcon } from "lucide-react"

import { useMediaQuery } from "@/shared/hooks/use-media-query"
import { useOnScreenMotion } from "@/shared/hooks/use-on-screen-motion"
import { Button } from "@/shared/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs"

import { ChatScene } from "./chat-scene"
import { InsightsScene } from "./insights-scene"
import { TasksScene } from "./tasks-scene"

export type WorkspaceTabId = "tasks" | "chat" | "insights"

export type WorkspaceTab = { id: WorkspaceTabId; title: string; description: string }

/* Each tab's icon and the screen it plays */
const TAB_PARTS: Record<WorkspaceTabId, { Icon: LucideIcon; Scene: ComponentType }> = {
  tasks: { Icon: ListChecks, Scene: TasksScene },
  chat: { Icon: MessagesSquare, Scene: ChatScene },
  insights: { Icon: ChartColumn, Scene: InsightsScene },
}

/*
 * The tour: "playing" moves to the next tab each time the active tab's
 * progress line fills (--workspace-dwell); "paused" freezes the line where it
 * is (the pause button); "stopped" shows the active tab with a full line,
 * once someone picks a tab. Play restarts the active tab's line.
 */
type TourMode = "playing" | "paused" | "stopped"

type WorkspaceTabsProps = {
  tabs: readonly WorkspaceTab[]
  /** The tab list's accessible name */
  label: string
  pause: string
  play: string
}

/**
 * Workspace section (ADR-0037): three tabs (Tasks, Chat, Insights), each with
 * an app window playing its screen. Real shadcn Tabs (Base UI): arrow keys move
 * between tabs, Enter or Space opens one.
 *
 * - The tour moves on by itself while the section is on screen. It holds while
 *   a mouse is over the tab list (not the window: a pointer resting there
 *   would freeze the tour) or focus is in it, and stops for good once a tab is
 *   picked. The pause button freezes and resumes it (WCAG 2.2.2).
 * - Each panel holds the tab's description (visible below lg, for screen
 *   readers from lg, where the tab shows it) and the window, which is
 *   aria-hidden: the copy carries the meaning. Only the open panel is mounted,
 *   so its screen plays from the start each time.
 * - Under reduced motion nothing moves on by itself, there's no pause button,
 *   and each screen shows its finished frame.
 */
export function WorkspaceTabs({ tabs, label, pause, play }: WorkspaceTabsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { inView, reducedMotion } = useOnScreenMotion(ref)
  // Only for the arrow keys: the layout follows the lg breakpoint in CSS, so it never jumps
  const wide = useMediaQuery("(width >= 64rem)")

  const [active, setActive] = useState<WorkspaceTabId>(tabs[0].id)
  const [mode, setMode] = useState<TourMode>("playing")
  const [pointerOver, setPointerOver] = useState(false)
  const [focusInList, setFocusInList] = useState(false)

  const touring = mode !== "stopped" && !reducedMotion
  const held = mode === "paused" || !inView || pointerOver || focusInList

  const advance = () => {
    const index = tabs.findIndex((tab) => tab.id === active)
    setActive(tabs[(index + 1) % tabs.length].id)
  }

  // On the tab list, mouse only: a tap sends pointerenter but never pointerleave
  const hover = {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setPointerOver(true)
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setPointerOver(false)
    },
  }

  return (
    <div ref={ref} className="w-full max-w-300">
      <Tabs
        value={active}
        onValueChange={(value: WorkspaceTabId, details) => {
          setActive(value)
          // "none" is a person's pick; the other reasons are Base UI's own fallbacks
          if (details.reason === "none") setMode("stopped")
        }}
        orientation={wide ? "vertical" : "horizontal"}
        className="grid w-full gap-group lg:grid-cols-3 lg:items-start"
      >
        <div className="flex items-center justify-between gap-inline lg:flex-col lg:items-start">
          <TabsList
            variant="line"
            aria-label={label}
            className="h-auto w-full justify-start lg:flex-col lg:items-stretch"
            {...hover}
            onFocus={() => setFocusInList(true)}
            onBlur={(event: FocusEvent) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFocusInList(false)
            }}
          >
            {tabs.map(({ id, title, description }) => {
              const { Icon } = TAB_PARTS[id]
              return (
                <TabsTrigger key={id} value={id} className="h-auto flex-col items-start gap-1 px-3 py-2 text-left whitespace-normal after:hidden lg:py-3">
                  <span className="flex items-center gap-icon">
                    <Icon />
                    {title}
                  </span>
                  {/* Shown from lg; the open panel repeats it for screen readers, so it isn't read twice */}
                  <span aria-hidden="true" className="hidden font-normal text-muted-foreground lg:block">
                    {description}
                  </span>
                  {id === active && (
                    <span
                      className="workspace-progress"
                      data-touring={touring ? "" : undefined}
                      data-held={held ? "" : undefined}
                      onAnimationEnd={advance}
                    />
                  )}
                </TabsTrigger>
              )
            })}
          </TabsList>

          {!reducedMotion && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={mode === "playing" ? pause : play}
              onClick={() => setMode(mode === "playing" ? "paused" : "playing")}
            >
              {mode === "playing" ? <Pause /> : <Play />}
            </Button>
          )}
        </div>

        {tabs.map(({ id, description }) => {
          const { Scene } = TAB_PARTS[id]
          return (
            <TabsContent key={id} value={id} className="flex flex-col gap-stack lg:col-span-2">
              <p className="marketing-body lg:sr-only">{description}</p>
              <div aria-hidden="true" className="workspace-screen">
                <Scene />
              </div>
            </TabsContent>
          )
        })}
      </Tabs>
    </div>
  )
}
