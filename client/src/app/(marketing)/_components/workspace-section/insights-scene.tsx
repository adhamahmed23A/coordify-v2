"use client"

import { useRef } from "react"

import { NumberTicker } from "@/shared/components/animations/number-ticker"
import { MOTION } from "@/shared/lib/motion"
import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/ui/badge"
import { Card, CardContent } from "@/shared/ui/card"

import { MARKETING_TEAM, type Person } from "../../constants/marketing-team-constants"
import { useBeatScript } from "../../hooks/use-beat-script"
import { TeamAvatar } from "../team-avatar"
import { WorkspaceWindow } from "./workspace-window"

/*
 * Insights tab (R29): the project's stats on its Overview (app-layout S8): stat
 * tiles, the team's activity over the last 7 days, and the members taking part
 * with their role, whether they're online and their open tasks. The numbers
 * are illustrative: how they're calculated is left to the backend.
 */
/*
 * A stat tile. `warning` shows its note in --destructive (overdue work, as S8
 * asks); `wideOnly` hides the tile on narrow windows, so phones get two tiles.
 */
type StatTile = { label: string; value: number; note?: string; warning?: boolean; wideOnly?: boolean }

const INSIGHTS_SCENE_CONTENT = {
  tiles: [
    { label: "Open tasks", value: 6, note: "1 overdue", warning: true },
    { label: "Comments this week", value: 24 },
    { label: "Reviews", value: 2, note: "1 waiting", wideOnly: true },
  ] as readonly StatTile[],
  activityTitle: "Activity",
  activityRange: "Last 7 days",
  membersTitle: "Members",
  open: "open",
} as const

/* One bar per day, as a share of the chart's height; the last one is today */
const ACTIVITY = [
  { day: "M", value: 40 },
  { day: "T", value: 65 },
  { day: "W", value: 50 },
  { day: "T", value: 85 },
  { day: "F", value: 70 },
  { day: "S", value: 20 },
  { day: "S", value: 55 },
] as const

/*
 * Open tasks per member. They add up to the "Open tasks" tile, and they agree
 * with the other tabs: yours match the sidebar's Tasks count (2), Maya has
 * one left after finishing "Add SMS reminders", Leo has "Cache table
 * availability" and the accepted "Handle double bookings", and Nora has
 * "Clarify no-show rules".
 */
const MEMBERS: { person: Person; open: number }[] = [
  { person: "you", open: 2 },
  { person: "nora", open: 1 },
  { person: "maya", open: 1 },
  { person: "leo", open: 2 },
]

/* The bars, then the member rows, appear one after another, MOTION.stagger (100ms) apart */
const STAGGER_MS = MOTION.stagger * 1000

/*
 * The script (ADR-0037), played once while the tab is open (~4.6s, inside the
 * tab's 9s): the tiles count up → the activity bars grow → the members are
 * listed → Leo comes online.
 * With `once` the last beat's ms is unused; it's a real hold anyway, so the
 * finished frame still shows if the script is ever made to loop.
 */
const SCRIPT = [
  { beat: "idle", ms: 400 },
  { beat: "tiles", ms: 1500 },
  { beat: "bars", ms: 1500 },
  { beat: "members", ms: 1200 },
  { beat: "online", ms: 2000 },
] as const

/**
 * Workspace, Insights tab (ADR-0037): the project Overview's stats, built from
 * stock shadcn parts (Card, Badge, Avatar with presence ring). The tiles count
 * up (Magic UI NumberTicker), the bars grow (a scale, D12) and Leo's dot turns
 * online. The chart shows from wide windows. Under reduced motion it shows the
 * finished numbers.
 */
export function InsightsScene() {
  const ref = useRef<HTMLDivElement>(null)
  const { reached, reducedMotion } = useBeatScript(ref, SCRIPT, "online", { once: true })
  const { tiles, activityTitle, activityRange, membersTitle, open } = INSIGHTS_SCENE_CONTENT

  return (
    <div ref={ref} className="h-full">
      <WorkspaceWindow view="overview">
        <ul className="grid grid-cols-2 gap-inline @md:grid-cols-3">
          {tiles.map(({ label, value, note, warning, wideOnly }) => (
            <li key={label} className={cn(wideOnly && "hidden @md:block")}>
              <Card size="sm" className="h-full">
                <CardContent className="flex flex-col gap-1">
                  <span className="truncate text-caption text-muted-foreground">{label}</span>
                  <span className="text-xl font-semibold">
                    {/* The ticker mounts on its beat, so it counts up from 0 as the tab opens */}
                    {reducedMotion ? value : reached("tiles") ? <NumberTicker value={value} spring={MOTION.numberSpring} /> : 0}
                  </span>
                  {note && (
                    <span className={cn("text-caption", warning ? "text-destructive" : "text-muted-foreground")}>
                      {note}
                    </span>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>

        <div className="grid min-h-0 flex-1 gap-stack @3xl:grid-cols-2">
          <section className="hidden min-h-0 flex-col gap-inline @3xl:flex">
            <h4 className="flex items-baseline justify-between gap-inline">
              <span className="font-medium">{activityTitle}</span>
              <span className="text-caption text-muted-foreground">{activityRange}</span>
            </h4>
            <div className="flex min-h-0 flex-1 items-end gap-1.5">
              {ACTIVITY.map(({ day, value }, index) => (
                <span key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span
                    className={cn("workspace-bar", index === ACTIVITY.length - 1 ? "bg-primary" : "bg-muted-foreground/30")}
                    data-shown={reached("bars") ? "" : undefined}
                    style={{ height: `${value}%`, transitionDelay: `${index * STAGGER_MS}ms` }}
                  />
                  <span className="text-caption text-muted-foreground">{day}</span>
                </span>
              ))}
            </div>
          </section>

          <section className="flex min-h-0 flex-col gap-inline">
            <h4 className="font-medium">{membersTitle}</h4>
            <ul className="flex flex-col gap-inline">
              {MEMBERS.map(({ person, open: openTasks }, index) => {
                const { name, role } = MARKETING_TEAM[person]
                const online = person !== "leo" || reached("online")
                return (
                  <li
                    key={person}
                    className="marketing-reveal flex items-center gap-inline"
                    data-shown={reached("members") ? "" : undefined}
                    style={{ transitionDelay: `${index * STAGGER_MS}ms` }}
                  >
                    <TeamAvatar person={person} />
                    <span className="min-w-0 truncate font-medium">{name}</span>
                    <Badge variant="outline" className="hidden @sm:inline-flex">
                      {role}
                    </Badge>
                    {/* Online dot: success when online (and a still, muted dot when not) */}
                    <span
                      className={cn(
                        "size-2 shrink-0 rounded-full transition-colors duration-(--duration-base)",
                        online ? "bg-success" : "bg-muted-foreground/30",
                      )}
                    />
                    <span className="ml-auto shrink-0 text-caption text-muted-foreground tabular-nums">
                      {openTasks} {open}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </WorkspaceWindow>
    </div>
  )
}
