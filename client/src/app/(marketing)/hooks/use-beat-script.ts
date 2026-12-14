"use client"

import { useEffect, useState, type RefObject } from "react"

import { useOnScreenMotion } from "@/shared/hooks/use-on-screen-motion"

/** One beat of a script: a name and how long it lasts, in ms. Entries may carry more fields */
type ScriptBeat = { beat: string; ms: number }

/**
 * Marketing landing: plays a scripted illustration (Features ADR-0029, How it
 * works ADR-0034). A script is a list of beats, each lasting `ms`, then the
 * next; after the last one a new round starts from the first.
 *
 * - It runs only while `ref` is on screen and motion is allowed. Leaving the
 *   screen resets it, so it plays from the top when it's back.
 * - Under reduced motion it rests on `stillBeat`: the illustration's finished
 *   frame (D12).
 * - `step` is the current script entry (the still one under reduced motion),
 *   and `reached(beat)` says whether the script is at that beat or past it.
 *   When a name appears more than once, `reached` uses its first entry.
 * - `round` counts rounds: key a scene on it to remount it in its starting layout.
 * - With `once`, it plays one round and rests on the last beat (that beat's
 *   `ms` is unused) instead of starting over. Leaving the screen still resets it.
 *
 * Keep `script` a module constant, so it is stable.
 * Used by: Features (upload and canvas cards), How it works (every step), Workspace (every tab, with `once`)
 *
 * const { step, reached, round, reducedMotion } = useBeatScript(ref, SCRIPT, "done")
 */
export function useBeatScript<S extends readonly ScriptBeat[]>(
  ref: RefObject<Element | null>,
  script: S,
  stillBeat: S[number]["beat"],
  { once = false }: { once?: boolean } = {},
) {
  const [index, setIndex] = useState(0)
  const [round, setRound] = useState(0)

  const motion = useOnScreenMotion(ref, {
    onStop: () => {
      setIndex(0)
      setRound((current) => current + 1)
    },
  })
  const { running, reducedMotion } = motion

  useEffect(() => {
    if (!running) return
    if (once && index === script.length - 1) return
    const timer = window.setTimeout(() => {
      if (index === script.length - 1) {
        setRound((current) => current + 1)
        setIndex(0)
      } else {
        setIndex(index + 1)
      }
    }, script[index].ms)
    return () => window.clearTimeout(timer)
  }, [index, once, running, script])

  const indexOf = (beat: S[number]["beat"]) => script.findIndex((entry) => entry.beat === beat)
  const at = reducedMotion ? indexOf(stillBeat) : index
  const step: S[number] = script[at]
  const reached = (beat: S[number]["beat"]) => at >= indexOf(beat)

  return { ...motion, step, reached, round }
}
