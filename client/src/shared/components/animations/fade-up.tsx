"use client"

import type { ReactNode } from "react"
import { motion } from "motion/react"

import { MOTION } from "@/shared/lib/motion"

type FadeUpElement =
  | "div"
  | "section"
  | "header"
  | "footer"
  | "article"
  | "ul"
  | "li"
  | "span"
  | "p"
  | "h1"
  | "h2"
  | "h3"

type FadeUpProps = {
  /** The element to render, so headings, lists and sections keep their semantics */
  as?: FadeUpElement
  /** Position in an entrance sequence: each step starts MOTION.stagger (100ms) later */
  step?: number
  /** Animate when scrolled into view (once) instead of on mount. Use it below the fold */
  inView?: boolean
  id?: string
  className?: string
  children: ReactNode
}

const HIDDEN = { opacity: 0, y: MOTION.offsetY }
const VISIBLE = { opacity: 1, y: 0 }

/**
 * Entrance animation (ADR-0026): fades in and rises 8px.
 * Reduced motion is handled app-wide by MotionProvider (fade only).
 *
 * <FadeUp as="h1" step={1}>…</FadeUp>
 * <FadeUp as="section" id="features" inView>…</FadeUp>
 */
export function FadeUp({ as = "div", step = 0, inView = false, id, className, children }: FadeUpProps) {
  // Every tag in FadeUpElement accepts the props used below, so one shared type is enough
  const Element = motion[as] as typeof motion.div

  const trigger = inView
    ? { whileInView: VISIBLE, viewport: { once: true, margin: "0px 0px -10% 0px" } }
    : { animate: VISIBLE }

  return (
    <Element
      id={id}
      className={className}
      initial={HIDDEN}
      {...trigger}
      transition={{
        duration: MOTION.duration.slow,
        ease: MOTION.ease.out,
        delay: step * MOTION.stagger,
      }}
    >
      {children}
    </Element>
  )
}
