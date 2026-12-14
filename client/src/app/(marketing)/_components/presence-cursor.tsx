import { MousePointer2 } from "lucide-react"

import { cn } from "@/shared/lib/utils"

import { MARKETING_TEAM, type Person } from "../constants/marketing-team-constants"

/** A point on a diagram stage, in px */
export type Point = readonly [number, number]

type PresenceCursorProps = {
  person: Person
  /** Where the cursor's tip is */
  at: Point
  /** While dragging, it moves on the drag's timing (--cursor-drag) instead of gliding (--cursor-travel) */
  dragging?: boolean
}

/*
 * A teammate's cursor on a landing canvas: the pointer in their presence color
 * with their name in a pill (D18). It glides to `at` (.marketing-cursor).
 * Used by: the canvas card (Features), the design step (How it works)
 */
export function PresenceCursor({ person, at, dragging = false }: PresenceCursorProps) {
  const { name, fill, background } = MARKETING_TEAM[person]

  return (
    <span
      className="marketing-cursor"
      data-dragging={dragging ? "" : undefined}
      style={{ translate: `${at[0]}px ${at[1]}px` }}
    >
      <MousePointer2 className={cn("size-4 stroke-white", fill)} />
      <span className={cn("mt-3 rounded-full px-1.5 py-0.5 text-xs font-medium text-white", background)}>{name}</span>
    </span>
  )
}
