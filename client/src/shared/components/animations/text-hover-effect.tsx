"use client"

/*
 * TextHoverEffect, vendored from Aceternity UI (ui.aceternity.com, registry
 * "text-hover-effect"). Third-party code (ADR-0030): don't refactor its
 * behavior. It is exempt from the project's no-arbitrary-values and
 * motion-token rules. Configure it from the caller: see
 * shared/components/footer/footer-wordmark.tsx.
 *
 * Adapted for Coordify (owner, 2026-12-14). Each change is marked `Coordify:`:
 *   1. Token colors: the outlines are --border, and the reveal under the
 *      cursor is --primary (no yellow, red, blue, cyan or violet stops).
 *   2. No built-in typography: Helvetica, text-7xl and font-bold are removed.
 *      The text inherits the page font; the caller sets the weight through
 *      `className` and the size in viewBox units through `fontSize` (default
 *      72, the size upstream's text-7xl gave).
 *   3. `viewBox` and `className` props (defaults: upstream's "0 0 300 100",
 *      full width), so the caller can fit and crop a longer word.
 *   4. The gradient and mask ids come from useId instead of the fixed
 *      "textGradient" / "revealMask" / "textMask": two instances, or any other
 *      SVG on the page using those ids, pointed at each other's defs (bug fix).
 *   5. `isStatic` draws the outline at once, without the intro or the hover
 *      reveal: the caller sets it under prefers-reduced-motion.
 */
/* eslint-disable */

import React, { useEffect, useId, useRef, useState } from "react"
import { motion } from "motion/react"

// Coordify: merges the caller's className (change 3)
import { cn } from "@/shared/lib/utils"

export const TextHoverEffect = ({
  text,
  duration,
  // Coordify: changes 2, 3 and 5
  fontSize = 72,
  viewBox = "0 0 300 100",
  className,
  isStatic = false,
}: {
  text: string
  duration?: number
  automatic?: boolean
  fontSize?: number
  viewBox?: string
  className?: string
  isStatic?: boolean
}) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const [cursor, setCursor] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)
  const [maskPosition, setMaskPosition] = useState({ cx: "50%", cy: "50%" })

  // Coordify: unique ids per instance (change 4)
  const id = useId()
  const gradientId = `${id}-text-gradient`
  const revealId = `${id}-reveal-mask`
  const maskId = `${id}-text-mask`

  useEffect(() => {
    if (svgRef.current && cursor.x !== null && cursor.y !== null) {
      const svgRect = svgRef.current.getBoundingClientRect()
      const cxPercentage = ((cursor.x - svgRect.left) / svgRect.width) * 100
      const cyPercentage = ((cursor.y - svgRect.top) / svgRect.height) * 100
      setMaskPosition({
        cx: `${cxPercentage}%`,
        cy: `${cyPercentage}%`,
      })
    }
  }, [cursor])

  // Coordify: the outline is drawn at once and the reveal is off (change 5)
  if (isStatic) {
    return (
      <svg
        width="100%"
        height="100%"
        viewBox={viewBox}
        xmlns="http://www.w3.org/2000/svg"
        className={cn("select-none", className)}
      >
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="middle"
          strokeWidth="0.3"
          fontSize={fontSize}
          className="fill-transparent stroke-border"
        >
          {text}
        </text>
      </svg>
    )
  }

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
      className={cn("select-none", className)}
    >
      <defs>
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" cx="50%" cy="50%" r="25%">
          {hovered && (
            <>
              {/* Coordify: --primary instead of the five hex stops (change 1) */}
              <stop offset="0%" style={{ stopColor: "var(--primary)" }} />
              <stop offset="100%" style={{ stopColor: "var(--primary)" }} />
            </>
          )}
        </linearGradient>

        <motion.radialGradient
          id={revealId}
          gradientUnits="userSpaceOnUse"
          r="20%"
          initial={{ cx: "50%", cy: "50%" }}
          animate={maskPosition}
          transition={{ duration: duration ?? 0, ease: "easeOut" }}
        >
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </motion.radialGradient>
        <mask id={maskId}>
          <rect x="0" y="0" width="100%" height="100%" fill={`url(#${revealId})`} />
        </mask>
      </defs>
      {/* Coordify: --border outlines, no built-in font (changes 1 and 2) */}
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        strokeWidth="0.3"
        fontSize={fontSize}
        className="fill-transparent stroke-border"
        style={{ opacity: hovered ? 0.7 : 0 }}
      >
        {text}
      </text>
      <motion.text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        strokeWidth="0.3"
        fontSize={fontSize}
        className="fill-transparent stroke-border"
        initial={{ strokeDashoffset: 1000, strokeDasharray: 1000 }}
        animate={{
          strokeDashoffset: 0,
          strokeDasharray: 1000,
        }}
        transition={{
          duration: 4,
          ease: "easeInOut",
        }}
      >
        {text}
      </motion.text>
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        stroke={`url(#${gradientId})`}
        strokeWidth="0.3"
        fontSize={fontSize}
        mask={`url(#${maskId})`}
        className="fill-transparent"
      >
        {text}
      </text>
    </svg>
  )
}
