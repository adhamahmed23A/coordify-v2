import { Sparkles } from "lucide-react"

import { Avatar, AvatarFallback } from "@/shared/ui/avatar"

/* The AI's avatar in the landing illustrations (Features, How it works): a small shadcn Avatar with a Sparkles icon */
export function AiAvatar() {
  return (
    <Avatar size="sm">
      <AvatarFallback>
        <Sparkles className="size-3" />
      </AvatarFallback>
    </Avatar>
  )
}
