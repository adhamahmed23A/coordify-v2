import type { ReactNode } from "react"
import { Bell, LayoutDashboard, ListChecks, MessagesSquare, type LucideIcon } from "lucide-react"

import { cn } from "@/shared/lib/utils"
import { AvatarGroup } from "@/shared/ui/avatar"
import { Badge } from "@/shared/ui/badge"

import { MARKETING_PROJECT_NAME } from "../../constants/marketing-project-constants"
import { ScreenCard } from "../screen-card"
import { TeamAvatar } from "../team-avatar"

const WORKSPACE_WINDOW_CONTENT = {
  project: MARKETING_PROJECT_NAME,
  views: {
    overview: "Overview",
    tasks: "Tasks",
    chat: "Chat",
  },
} as const

export type WorkspaceView = keyof typeof WORKSPACE_WINDOW_CONTENT.views

const VIEW_ICON: Record<WorkspaceView, LucideIcon> = {
  overview: LayoutDashboard,
  tasks: ListChecks,
  chat: MessagesSquare,
}

/* The whole landing team is in the project; the top bar shows them as an avatar group */
const PEOPLE = ["you", "nora", "maya", "leo"] as const

type WorkspaceWindowProps = {
  /** The sidebar item that is open: it matches the tab */
  view: WorkspaceView
  /** The bell's unread count (the chat tab raises it) */
  notifications?: number
  /** Unread messages beside Chat in the sidebar (the chat tab raises it) */
  chatUnread?: number
  /** My open tasks in this project, beside Tasks in the sidebar */
  openTasks?: number
  /** The screen: it fades in each time the tab opens */
  children: ReactNode
}

/**
 * Workspace section (ADR-0037): the app window every tab plays in, built like
 * the app shell (app-layout § 1–3) from stock shadcn parts: a top bar with the
 * project, the team (Avatar with presence ring) and the notifications bell,
 * a slim project sidebar (Overview · Tasks · Chat, the open one highlighted),
 * and the screen. It's the same ScreenCard surface as How it works, so it's
 * inert. The sidebar shows from wide windows only, like the app's (a Sheet
 * on small screens).
 */
export function WorkspaceWindow({
  view,
  notifications = 3,
  chatUnread = 1,
  openTasks = 2,
  children,
}: WorkspaceWindowProps) {
  const { project, views } = WORKSPACE_WINDOW_CONTENT
  const counts: Record<WorkspaceView, number | undefined> = {
    overview: undefined,
    tasks: openTasks,
    chat: chatUnread,
  }

  return (
    <ScreenCard className="@container gap-0 py-0">
      <header className="flex items-center gap-stack border-b px-4 py-2.5">
        <span className="min-w-0 truncate font-medium">{project}</span>
        <AvatarGroup className="ml-auto hidden @sm:flex">
          {PEOPLE.map((person) => (
            <TeamAvatar key={person} person={person} />
          ))}
        </AvatarGroup>
        <span className="ml-auto flex shrink-0 items-center gap-1 text-muted-foreground @sm:ml-0">
          <Bell className="size-4" />
          {/* Keyed on the count, so a new notification fades in */}
          <Badge key={notifications} variant="secondary" className="marketing-appear">
            {notifications}
          </Badge>
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        <ul className="hidden w-40 shrink-0 flex-col gap-1 border-r p-2 @2xl:flex">
          {(Object.keys(views) as WorkspaceView[]).map((item) => {
            const Icon = VIEW_ICON[item]
            const count = counts[item]
            return (
              <li
                key={item}
                className={cn(
                  "flex items-center gap-inline rounded-md px-2 py-1.5",
                  item === view ? "bg-muted font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                {views[item]}
                {count !== undefined && (
                  <span key={count} className="marketing-appear ml-auto text-caption text-muted-foreground tabular-nums">
                    {count}
                  </span>
                )}
              </li>
            )
          })}
        </ul>

        <div className="marketing-appear relative flex min-w-0 flex-1 flex-col gap-stack overflow-hidden p-4">
          {children}
        </div>
      </div>
    </ScreenCard>
  )
}
