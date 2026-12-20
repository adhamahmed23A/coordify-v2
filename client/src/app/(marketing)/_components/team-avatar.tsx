import { cn } from "@/shared/lib/utils"
import { Avatar, AvatarFallback } from "@/shared/ui/avatar"

import { MARKETING_TEAM, type Person } from "../constants/marketing-team-constants"

type TeamAvatarProps = {
  person: Person
  size?: "sm" | "default" | "lg"
  className?: string
}

/*
 * A teammate as the app shows them (design-system § 10, "Avatar + presence
 * ring"): the stock shadcn Avatar with their initial, ringed in their presence
 * color (D18). The ring is an outline, so it stays flat (D11).
 */
export function TeamAvatar({ person, size = "sm", className }: TeamAvatarProps) {
  const { initial, outline } = MARKETING_TEAM[person]
  return (
    <Avatar size={size} className={cn("outline-2 outline-offset-1 ml-1", outline, className)}>
      <AvatarFallback className="font-medium text-foreground">{initial}</AvatarFallback>
    </Avatar>
  )
}
