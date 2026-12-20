"use client"

/*
 * NumberTicker, vendored from Magic UI (magicui.design, registry "number-ticker").
 * Third-party code (ADR-0030): don't refactor its behavior. It is exempt from
 * the project's no-arbitrary-values and motion-token rules. Configure it from
 * the caller: see app/(marketing)/_components/workspace-section/insights-scene.tsx.
 *
 * Styling adapted to shadcn / the design system (ADR-0030). Each change is
 * marked `Coordify:` in the code:
 *   1. `cn` comes from @/shared/lib/utils.
 *   2. No built-in colors or tracking (text-black / dark:text-white /
 *      tracking-wider): the number takes the caller's color and type.
 *   3. An optional `spring` prop (stiffness, damping), defaulting to the
 *      upstream values, so a caller can count faster. The landing passes
 *      MOTION.numberSpring (ADR-0038).
 */
/* eslint-disable */

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react"
import { useInView, useMotionValue, useSpring } from "motion/react"

// Coordify: project path for cn (change 1)
import { cn } from "@/shared/lib/utils"

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number
  startValue?: number
  direction?: "up" | "down"
  delay?: number
  decimalPlaces?: number
  // Coordify: the count's spring, upstream values by default (change 3)
  spring?: { stiffness: number; damping: number }
}

export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  className,
  decimalPlaces = 0,
  spring = { damping: 60, stiffness: 100 },
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionValue = useMotionValue(direction === "down" ? value : startValue)
  // Coordify: the spring comes from the prop (change 3)
  const springValue = useSpring(motionValue, spring)
  const isInView = useInView(ref, { once: true, margin: "0px" })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null

    if (isInView) {
      timer = setTimeout(() => {
        motionValue.set(direction === "down" ? startValue : value)
      }, delay * 1000)
    }

    return () => {
      if (timer !== null) {
        clearTimeout(timer)
      }
    }
  }, [motionValue, isInView, delay, value, direction, startValue])

  useEffect(
    () =>
      springValue.on("change", (latest) => {
        if (ref.current) {
          ref.current.textContent = Intl.NumberFormat("en-US", {
            minimumFractionDigits: decimalPlaces,
            maximumFractionDigits: decimalPlaces,
          }).format(Number(latest.toFixed(decimalPlaces)))
        }
      }),
    [springValue, decimalPlaces]
  )

  return (
    <span
      ref={ref}
      className={cn(
        // Coordify: no built-in colors or tracking (change 2)
        "inline-block tabular-nums",
        className
      )}
      {...props}
    >
      {startValue}
    </span>
  )
}
