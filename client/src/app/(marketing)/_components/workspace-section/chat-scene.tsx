"use client"

import { useRef, type ReactNode } from "react"
import { Hash, MessageSquare, Paperclip, SendHorizontal, Server, Users } from "lucide-react"

import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/ui/badge"
import { Card, CardContent } from "@/shared/ui/card"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/shared/ui/input-group"
import { Separator } from "@/shared/ui/separator"

import { MARKETING_TEAM, type Person } from "../../constants/marketing-team-constants"
import { useBeatScript } from "../../hooks/use-beat-script"
import { TeamAvatar } from "../team-avatar"
import { WorkspaceWindow } from "./workspace-window"

/*
 * Chat tab (R17, R28): the project chat (app-layout S15) with its channels and
 * direct messages, a thread under a message, an @mention and a link to a
 * diagram element. People's avatars, no AI: it stays distinct from the
 * Requirements chat.
 */
/* A channel in the list; `unread` puts the unread badge on it (the count comes from the script) */
type Channel = { name: string; unread?: boolean }

const CHAT_SCENE_CONTENT = {
  channelsTitle: "Channels",
  /* The conversation on screen; it's highlighted in the list */
  openChannel: "general",
  channels: [{ name: "general" }, { name: "backend", unread: true }] as readonly Channel[],
  directTitle: "Direct messages",
  members: "4",
  composer: "Message #general",
  attach: "Attach",
  send: "Send",
  typing: "is typing…",
  reply: "1 reply",
  replies: "2 replies",
  earlier: { person: "leo", time: "10:02", text: "Pushed the Queue to the diagram." },
  question: { person: "nora", time: "10:14", text: "Can guests book for groups of 20+?" },
  answer: { person: "maya", time: "10:16", mention: "@Nora", text: "yes, see" },
  link: { node: "Bookings API", meta: "Diagram element" },
} as const

/*
 * The script (ADR-0037), played once while the tab is open (~6.6s, inside the
 * tab's 9s): Nora asks in #general → Leo is typing → he answers in a thread
 * (1 reply), Nora follows up there (2 replies) → Maya answers in the channel
 * with an @mention and a link to the Bookings API node → #backend gets a new
 * message, and the bell a new notification.
 * With `once` the last beat's ms is unused; it's a real hold anyway, so the
 * finished frame still shows if the script is ever made to loop.
 */
const SCRIPT = [
  { beat: "idle", ms: 600 },
  { beat: "question", ms: 1300 },
  { beat: "typing", ms: 1300 },
  { beat: "reply", ms: 900 },
  { beat: "replies", ms: 900 },
  { beat: "answer", ms: 1600 },
  { beat: "unread", ms: 2000 },
] as const

/**
 * Workspace, Chat tab (ADR-0037): the chat screen built from stock shadcn parts
 * (Avatar with presence ring, Badge, Card, Separator, InputGroup). The channel
 * list shows from wide windows. Under reduced motion it shows the finished
 * conversation.
 */
export function ChatScene() {
  const ref = useRef<HTMLDivElement>(null)
  const { reached } = useBeatScript(ref, SCRIPT, "unread", { once: true })
  const content = CHAT_SCENE_CONTENT
  const unread = reached("unread")
  // The only unread messages are in #backend, so the sidebar's Chat count is the same number
  const backendUnread = unread ? 2 : 1

  return (
    <div ref={ref} className="h-full">
      <WorkspaceWindow view="chat" notifications={unread ? 4 : 3} chatUnread={backendUnread}>
        <div className="flex min-h-0 flex-1 gap-stack">
          <ChannelList unreadCount={backendUnread} />
          <Separator orientation="vertical" className="hidden @3xl:block" />

          <div className="flex min-w-0 flex-1 flex-col gap-stack">
            <div className="flex items-center gap-inline">
              <Hash className="size-4 text-muted-foreground" />
              <h4 className="font-medium">{content.openChannel}</h4>
              <span className="ml-auto flex items-center gap-1 text-caption text-muted-foreground">
                <Users className="size-3.5" />
                {content.members}
              </span>
            </div>

            <ul className="workspace-chat">
              <Message {...content.earlier} />
              {reached("question") && (
                <Message {...content.question}>
                  {reached("reply") && (
                    <ThreadChip key={reached("replies") ? 2 : 1} people={reached("replies") ? ["leo", "nora"] : ["leo"]} />
                  )}
                </Message>
              )}
              {reached("typing") && !reached("reply") && (
                <li className="marketing-appear text-caption text-muted-foreground">
                  {MARKETING_TEAM.leo.name} {content.typing}
                </li>
              )}
              {reached("answer") && (
                <Message person={content.answer.person} time={content.answer.time}>
                  <p>
                    <span className="rounded-sm bg-primary/10 px-0.5 font-medium text-primary">{content.answer.mention}</span>{" "}
                    {content.answer.text}
                  </p>
                  <LinkPreview />
                </Message>
              )}
            </ul>

            <InputGroup>
              <InputGroupAddon>
                <InputGroupButton size="icon-xs" aria-label={content.attach}>
                  <Paperclip />
                </InputGroupButton>
              </InputGroupAddon>
              <InputGroupInput readOnly placeholder={content.composer} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" variant="default" aria-label={content.send}>
                  <SendHorizontal />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </WorkspaceWindow>
    </div>
  )
}

/* The conversation list: channels (the open one highlighted), then direct messages */
function ChannelList({ unreadCount }: { unreadCount: number }) {
  const { channelsTitle, openChannel, channels, directTitle } = CHAT_SCENE_CONTENT

  return (
    <div className="hidden w-36 shrink-0 flex-col gap-1 @3xl:flex">
      <span className="px-2 text-caption text-muted-foreground">{channelsTitle}</span>
      {channels.map(({ name, unread }) => (
        <span
          key={name}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-2 py-1",
            name === openChannel ? "bg-muted font-medium" : "text-muted-foreground",
          )}
        >
          <Hash className="size-3.5 shrink-0" />
          {name}
          {/* Keyed on the count, so a new message fades in */}
          {unread && (
            <Badge key={unreadCount} variant="secondary" className="marketing-appear ml-auto">
              {unreadCount}
            </Badge>
          )}
        </span>
      ))}
      <span className="mt-2 px-2 text-caption text-muted-foreground">{directTitle}</span>
      <span className="flex items-center gap-1.5 px-2 py-1 text-muted-foreground">
        <TeamAvatar person="nora" />
        {MARKETING_TEAM.nora.name}
      </span>
    </div>
  )
}

type MessageProps = {
  person: Person
  time: string
  /** Plain text. Leave it out when the children carry the text (e.g. with a styled @mention) */
  text?: string
  children?: ReactNode
}

/* A message: the sender's avatar (presence ring), name and time, the text, then anything under it */
function Message({ person, time, text, children }: MessageProps) {
  return (
    <li className="marketing-appear flex gap-inline">
      <TeamAvatar person={person} />
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex items-baseline gap-inline">
          <span className="font-medium">{MARKETING_TEAM[person].name}</span>
          <span className="text-caption text-muted-foreground">{time}</span>
        </span>
        {text && <p>{text}</p>}
        {children}
      </div>
    </li>
  )
}

/* Replies in a thread under a message: how many, and who replied. The caller keys it on the count, so each new reply fades in */
function ThreadChip({ people }: { people: Person[] }) {
  const { reply, replies } = CHAT_SCENE_CONTENT
  return (
    <span className="marketing-appear flex items-center gap-1.5 text-caption">
      <MessageSquare className="size-3.5 text-primary" />
      <span className="font-medium text-primary">{people.length === 1 ? reply : replies}</span>
      <span className="text-muted-foreground">{people.map((person) => MARKETING_TEAM[person].name).join(", ")}</span>
    </span>
  )
}

/* A link to a diagram element renders as a preview card: the node's palette tile, its name and what it is */
function LinkPreview() {
  const { node, meta } = CHAT_SCENE_CONTENT.link
  return (
    <Card size="sm" className="w-fit py-2">
      <CardContent className="flex items-center gap-inline">
        <span className="marketing-node-tile" data-slot-color="blue">
          <Server />
        </span>
        <span className="flex flex-col">
          <span className="font-medium">{node}</span>
          <span className="text-caption text-muted-foreground">{meta}</span>
        </span>
      </CardContent>
    </Card>
  )
}
