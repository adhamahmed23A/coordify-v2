"use client"

import { Fragment } from "react"
import { Mail, UserPlus } from "lucide-react"

import { ScrollScene } from "@/shared/components/animations/scroll-scene"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card"
import { Separator } from "@/shared/ui/separator"

import { MARKETING_PROJECT_NAME } from "../../constants/marketing-project-constants"
import { MARKETING_TEAM, type Person } from "../../constants/marketing-team-constants"
import { TeamAvatar } from "../team-avatar"
import { ScreenCard } from "../screen-card"

/* Step 1 (J1): the Owner creates the project and invites the team, each with a role for this project (R14–R16) */
const SETUP_SCENE_CONTENT = {
  title: "Members",
  description: MARKETING_PROJECT_NAME,
  invite: "Invite",
  invited: "Invited",
  footer: "Roles are set per project: the same person can be an Engineer here and Requirements elsewhere.",
} as const

/*
 * The scene's beats, as points of the scroll (ScrollScene): Nora is invited,
 * then joins as Requirements; Maya and Leo are invited, then join as Engineers.
 */
const BEATS = [0.3, 0.42, 0.56, 0.7] as const

/* For each member: the beat their row appears (invited) and the beat they join with their role */
const MEMBERS: { person: Person; invitedAt: number; joinedAt: number }[] = [
  { person: "you", invitedAt: 0, joinedAt: 0 },
  { person: "nora", invitedAt: 1, joinedAt: 2 },
  { person: "maya", invitedAt: 3, joinedAt: 4 },
  { person: "leo", invitedAt: 3, joinedAt: 4 },
]

function MemberRow({ person, invited, joined }: { person: Person; invited: boolean; joined: boolean }) {
  const { name, email, role } = MARKETING_TEAM[person]
  return (
    <li className="marketing-reveal flex items-center gap-stack py-2" data-shown={invited ? "" : undefined}>
      <TeamAvatar person={person} size="default" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium">{name}</span>
        <span className="truncate text-muted-foreground">{email}</span>
      </span>
      {/* The badge changes from "Invited" to their role as they join (keyed, so it fades in anew) */}
      {joined ? (
        <Badge key="role" variant={person === "you" ? "default" : "secondary"} className="marketing-appear">
          {role}
        </Badge>
      ) : (
        <Badge key="invited" variant="outline">
          <Mail data-icon="inline-start" />
          {SETUP_SCENE_CONTENT.invited}
        </Badge>
      )}
    </li>
  )
}

/**
 * How it works, step 1 (ADR-0035): the project's Members screen, built from
 * the app's own components (shadcn Card, Button, Badge, Avatar, Separator).
 * As it scrolls past: Nora is invited and joins as Requirements, then Maya
 * and Leo are invited and join as Engineers. Each person keeps their presence
 * ring (D18). Under reduced motion it shows the whole team.
 */
export function SetupScene() {
  const { title, description, invite, footer } = SETUP_SCENE_CONTENT

  return (
    <ScrollScene beats={BEATS} className="how-screen">
      {(beat) => (
        <ScreenCard>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
            <CardAction>
              <Button>
                <UserPlus data-icon="inline-start" />
                {invite}
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="min-h-0 flex-1">
            <ul className="flex flex-col">
              {MEMBERS.map(({ person, invitedAt, joinedAt }, index) => (
                <Fragment key={person}>
                  {index > 0 && <Separator className="marketing-reveal" data-shown={beat >= invitedAt ? "" : undefined} />}
                  <MemberRow person={person} invited={beat >= invitedAt} joined={beat >= joinedAt} />
                </Fragment>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="hidden text-muted-foreground @md:flex">{footer}</CardFooter>
        </ScreenCard>
      )}
    </ScrollScene>
  )
}
