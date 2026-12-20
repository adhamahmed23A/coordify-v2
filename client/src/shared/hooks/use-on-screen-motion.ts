import { useState, type RefObject } from "react"

import { useInView } from "./use-in-view"
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion"

type OnScreenMotion = {
  /** The element is on screen */
  inView: boolean
  /** The OS asks for reduced motion */
  reducedMotion: boolean
  /** On screen and motion allowed: decorative loops may run */
  running: boolean
  /** The element has been on screen at least once (stays true) */
  seen: boolean
  /** How many times `running` has turned on: use it as a key to replay an intro on each return */
  visit: number
}

/**
 * When a decorative animation may run (ADR-0029): only while its element is on
 * screen and the OS doesn't ask for reduced motion.
 *
 * const ref = useRef<HTMLDivElement>(null)
 * const { running, seen } = useOnScreenMotion(ref, { onStop: () => setStep("idle") })
 *
 * `onStop` runs while rendering, the moment `running` turns off (leaving the
 * screen, or reduced motion turning on). Use it to reset a script so it plays
 * from the top next time; it may set the calling component's state.
 */
export function useOnScreenMotion(
  ref: RefObject<Element | null>,
  { onStop }: { onStop?: () => void } = {},
): OnScreenMotion {
  const inView = useInView(ref)
  const reducedMotion = usePrefersReducedMotion()
  const running = inView && !reducedMotion

  // Derived from the previous render (React's "adjust state while rendering" pattern)
  const [seen, setSeen] = useState(false)
  if (inView && !seen) setSeen(true)

  const [visit, setVisit] = useState(0)
  const [wasRunning, setWasRunning] = useState(running)
  if (running !== wasRunning) {
    setWasRunning(running)
    if (running) setVisit((current) => current + 1)
    else onStop?.()
  }

  return { inView, reducedMotion, running, seen, visit }
}
