"use client"

import { useRef } from "react"
import { Check, Link2, Plus, Sparkles } from "lucide-react"

import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent } from "@/shared/ui/card"

import type { Person } from "../../constants/marketing-team-constants"
import { useBeatScript } from "../../hooks/use-beat-script"
import { PresenceCursor, type Point } from "../presence-cursor"
import { TeamAvatar } from "../team-avatar"
import { WorkspaceWindow } from "./workspace-window"

/*
 * Tasks tab (R27): the project's task list (app-layout S14, List view). The AI
 * suggests a task from a review comment, you accept it (a person always
 * decides), and Maya finishes one of hers.
 */
const TASKS_SCENE_CONTENT = {
  title: "Tasks",
  newTask: "Task",
  suggestion: {
    title: "Handle double bookings",
    source: "Suggested from a review comment",
    accept: "Accept",
    dismiss: "Dismiss",
  },
  status: { open: "Open", progress: "In progress", done: "Done" },
} as const

type Status = keyof typeof TASKS_SCENE_CONTENT.status
type Task = { id: string; title: string; person: Person; due: string; link: string; status: Status; suggested?: boolean }

const TASKS: Task[] = [
  { id: "no-show", title: "Clarify no-show rules", person: "nora", due: "Due Mon", link: "Chat", status: "open" },
  { id: "sms", title: "Add SMS reminders", person: "maya", due: "Due Fri", link: "Reminder job", status: "progress" },
  { id: "cache", title: "Cache table availability", person: "leo", due: "Due Thu", link: "Bookings API", status: "progress" },
]
/* The task Maya finishes on the last beat */
const FINISHED_BY_MAYA = "sms"

/* The suggestion, once accepted: assigned to Leo, linked to the review comment it came from */
const ACCEPTED: Task = {
  id: "double",
  title: TASKS_SCENE_CONTENT.suggestion.title,
  person: "leo",
  due: "Due Wed",
  link: "Review comment",
  status: "open",
  suggested: true,
}

/*
 * The script (ADR-0037), played once while the tab is open (~7.5s, inside the
 * tab's 9s): the suggestion slides in → your cursor glides to Accept → presses
 * it → the task joins the list → Maya finishes "Add SMS reminders".
 * With `once` the last beat's ms is unused; it's a real hold anyway, so the
 * finished frame still shows if the script is ever made to loop.
 */
const SCRIPT = [
  { beat: "idle", ms: 700 },
  { beat: "suggested", ms: 1300 },
  { beat: "cursor", ms: 1000 },
  { beat: "pressed", ms: 300 },
  { beat: "accepted", ms: 1800 },
  { beat: "done", ms: 2000 },
] as const

/*
 * Your cursor's tip, in px from the suggestion card's top-right corner: it
 * waits below the card, then glides onto Accept (and stays for the press)
 */
const CURSOR = { waiting: [-70, 90], onAccept: [-56, 30] } as const satisfies Record<string, Point>

/**
 * Workspace, Tasks tab (ADR-0037): the task list built from stock shadcn parts
 * (Card, Button, Badge, Avatar with presence ring). A ✨ suggestion slides in,
 * your presence cursor accepts it, it joins the list with the live-change
 * highlight, then Maya ticks "Add SMS reminders" and its badge turns Done.
 * Under reduced motion it shows the finished list.
 */
export function TasksScene() {
  const ref = useRef<HTMLDivElement>(null)
  const { step, reached } = useBeatScript(ref, SCRIPT, "done", { once: true })
  const { title, newTask, suggestion } = TASKS_SCENE_CONTENT

  const accepted = reached("accepted")
  const done = reached("done")
  const tasks = accepted ? [ACCEPTED, ...TASKS] : TASKS
  const cursorAt = reached("cursor") ? CURSOR.onAccept : CURSOR.waiting

  return (
    <div ref={ref} className="h-full">
      <WorkspaceWindow view="tasks">
        <div className="flex items-center justify-between gap-inline">
          <h4 className="font-medium">{title}</h4>
          <Button size="sm" variant="outline">
            <Plus data-icon="inline-start" />
            {newTask}
          </Button>
        </div>

        {/*
          The AI suggests, a person decides (R27): the card leaves once accepted.
          It slides in: the fade of .marketing-appear plus a 4px rise (tw-animate-css, transform only, D12)
        */}
        {reached("suggested") && !accepted && (
          <Card size="sm" className="marketing-appear relative overflow-visible slide-in-from-bottom-1">
            <CardContent className="flex items-center gap-inline">
              <Sparkles className="size-4 shrink-0 text-primary" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{suggestion.title}</span>
                <span className="truncate text-caption text-muted-foreground">{suggestion.source}</span>
              </span>
              <Button size="sm" variant="ghost" className="hidden @md:inline-flex">
                {suggestion.dismiss}
              </Button>
              <Button size="sm" className="marketing-press" data-pressed={step.beat === "pressed" ? "" : undefined}>
                {suggestion.accept}
              </Button>
            </CardContent>
            {/* Anchored to the card's top-right corner, so it lands on Accept at any width */}
            <span className="absolute top-0 right-0">
              <PresenceCursor person="you" at={cursorAt} />
            </span>
          </Card>
        )}

        <ul className="flex flex-col divide-y">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task.id === FINISHED_BY_MAYA && done ? { ...task, status: "done" } : task}
              highlight={
                (task.id === ACCEPTED.id && step.beat === "accepted") || (task.id === FINISHED_BY_MAYA && step.beat === "done")
              }
            />
          ))}
        </ul>
      </WorkspaceWindow>
    </div>
  )
}

/* A row of the list: checkbox, title (✨ if the AI suggested it), link chip, status, due date and assignee */
function TaskRow({ task, highlight }: { task: Task; highlight: boolean }) {
  const { title, person, due, link, status, suggested } = task
  const isDone = status === "done"

  return (
    <li className={cn("relative flex items-center gap-inline py-2", suggested && "marketing-appear")}>
      {/* A checkbox as the app draws it: it fills with --primary once done */}
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-sm border transition-colors duration-(--duration-base)",
          isDone && "border-primary bg-primary text-primary-foreground",
        )}
      >
        {isDone && <Check className="size-3" />}
      </span>
      <span className={cn("min-w-0 flex-1 truncate", isDone && "text-muted-foreground line-through")}>{title}</span>
      {suggested && <Sparkles className="size-3.5 shrink-0 text-muted-foreground" />}
      <Badge variant="outline" className="hidden @xl:inline-flex">
        <Link2 data-icon="inline-start" />
        {link}
      </Badge>
      <Badge key={status} variant={isDone ? "secondary" : "outline"} className="marketing-appear hidden @md:inline-flex">
        {isDone && <Check data-icon="inline-start" />}
        {TASKS_SCENE_CONTENT.status[status]}
      </Badge>
      <span className="hidden shrink-0 text-caption text-muted-foreground @lg:inline">{due}</span>
      <TeamAvatar person={person} />
      {/* Live-change highlight: a new or changed task tints, then fades (design-system § 8) */}
      {highlight && <span className="marketing-live" />}
    </li>
  )
}
