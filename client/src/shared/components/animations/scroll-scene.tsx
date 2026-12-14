"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useScroll, useTransform } from "motion/react"

import { usePrefersReducedMotion } from "@/shared/hooks/use-prefers-reduced-motion"
import { MOTION } from "@/shared/lib/motion"
import { cn } from "@/shared/lib/utils"

/*
 * Scroll range of a scene: from its top 15% into the viewport to its bottom
 * a quarter up from the viewport's bottom, so it finishes while fully in
 * view. It isn't pinned: it plays while it passes by (owner, 2026-12-14).
 */
const SCENE_START = 0.85
const SCENE_END = 0.75
const SCENE_OFFSET: [`start ${number}`, `end ${number}`] = [`start ${SCENE_START}`, `end ${SCENE_END}`]

/* The same progress, measured from the element's box (drives the beats) */
function measureProgress(element: Element): number {
  const { top, height } = element.getBoundingClientRect()
  const viewport = window.innerHeight
  const progress = (SCENE_START * viewport - top) / (height + (SCENE_START - SCENE_END) * viewport)
  return Math.min(1, Math.max(0, progress))
}

/* The gentle tilt-in (owner: no steep 3D): its numbers are motion tokens */
const TILT_IN = MOTION.sceneTiltIn

/* How many of the scene's beat points a scroll position has passed */
const passedBeats = (beats: readonly number[], progress: number) => beats.filter((point) => progress >= point).length

type ScrollSceneProps = {
  /**
   * Scroll points (0–1 of the range) where the scene's beats happen, in order.
   * The scene gets how many it has passed; CSS transitions animate each change.
   */
  beats: readonly number[]
  className?: string
  children: (beat: number) => ReactNode
}

/**
 * A scene that plays as it scrolls past (ADR-0035). It tilts in gently, 1:1
 * with the scroll (no spring, so it never trails the wheel), and its beats
 * switch as the scroll passes each point: forward going down, back going up.
 * Only the beat number reaches React, so it re-renders a handful of times per
 * pass, not per scroll tick; the motion between beats is CSS transitions.
 * Under reduced motion it is flat and shows the last beat. Decorative
 * (aria-hidden): the step's copy carries the meaning. Make the content inert
 * (How it works does, in ScreenCard), so nothing inside takes focus, while a
 * surface around it may still follow the cursor.
 *
 * <ScrollScene beats={[0.3, 0.5, 0.7]}>{(beat) => <Screen beat={beat} />}</ScrollScene>
 */
export function ScrollScene({ beats, className, children }: ScrollSceneProps) {
  const reducedMotion = usePrefersReducedMotion()

  if (reducedMotion) {
    return (
      <div aria-hidden="true" className={cn("@container", className)}>
        {children(beats.length)}
      </div>
    )
  }

  return <MovingScene beats={beats} className={className}>{children}</MovingScene>
}

function MovingScene({ beats, className, children }: ScrollSceneProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: SCENE_OFFSET })

  const rotateX = useTransform(scrollYProgress, [0, TILT_IN.until], [TILT_IN.rotateX, 0])
  const y = useTransform(scrollYProgress, [0, TILT_IN.until], [TILT_IN.y, 0])
  const opacity = useTransform(scrollYProgress, [0, TILT_IN.until], [TILT_IN.opacity, 1])

  /*
   * The beat comes from the scene's box, measured on every scroll and resize
   * and once after layout, so it is right even for a scene the page jumps to or
   * past (a reload, a #link). React re-renders only when the beat changes.
   */
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (ref.current) setBeat(passedBeats(beats, measureProgress(ref.current)))
      })
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [beats])

  return (
    <div ref={ref} aria-hidden="true" className={cn("@container perspective-distant", className)}>
      <motion.div style={{ rotateX, y, opacity }} className="size-full origin-bottom">
        {children(beat)}
      </motion.div>
    </div>
  )
}
