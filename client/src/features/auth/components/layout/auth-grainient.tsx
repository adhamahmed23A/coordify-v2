"use client"

import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"

import Grainient from "@/shared/components/animations/grainient"
import { useMediaQuery } from "@/shared/hooks/use-media-query"

const COLOR_TOKENS = [
  "--grainient-color-1",
  "--grainient-color-2",
  "--grainient-color-3",
  "--grainient-color-4",
  "--grainient-color-5",
] as const

type GrainientSettings = {
  colors: string[]
  angle: number
  speed: number
  flow: number
  silk: number
  grain: number
  stir: number
  saturation: number
  dpr: number
}

/**
 * Reads Grainient's settings from the tokens on .auth-grainient in features/auth/styles.css.
 * Each color token is resolved through the element's `color`, so the browser
 * turns var(), color-mix() and oklch() into an absolute color that Grainient's
 * canvas can parse.
 */
function readSettings(el: HTMLElement): GrainientSettings {
  const num = (name: string) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0
  const colors = COLOR_TOKENS.map((name) => {
    el.style.color = `var(${name})`
    return getComputedStyle(el).color
  })
  el.style.removeProperty("color")

  return {
    colors,
    angle: num("--grainient-angle"),
    speed: num("--grainient-speed"),
    flow: num("--grainient-flow"),
    silk: num("--grainient-silk"),
    grain: num("--grainient-grain"),
    stir: num("--grainient-stir"),
    saturation: num("--grainient-saturation"),
    dpr: num("--grainient-dpr"),
  }
}

/**
 * The auth visual panel's background (ADR-0031): React Bits Grainient in the
 * indigo accent. Decorative only. It mounts from lg (1024px), where the panel
 * shows, so phones never create a WebGL context for it.
 */
export function AuthGrainient() {
  const ref = useRef<HTMLDivElement>(null)
  const { theme,resolvedTheme } = useTheme()
  const isDesktop = useMediaQuery("(min-width: 64rem)")
  const [settings, setSettings] = useState<GrainientSettings | null>(null)
 
  // Re-read the tokens when the theme changes: the color ramp differs per theme
  useEffect(() => {
    const el = ref.current
    if (!el || !resolvedTheme || !isDesktop) return
    const frame = requestAnimationFrame(() => setSettings(readSettings(el)))
    return () => cancelAnimationFrame(frame)
  }, [resolvedTheme, isDesktop])

  return (
    <div ref={ref} className="auth-grainient pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      {isDesktop && settings && (
        <Grainient
          colors={settings.colors}
          type="linear"
          angle={settings.angle}
          speed={settings.speed}
          flow={settings.flow}
          silk={settings.silk}
          grainAmount={settings.grain}
          stir={settings.stir}
          saturation={settings.saturation}
          dpr={settings.dpr}
          clickSwirl={false}
           lightMode={theme==="light"}
        />
      )}
    </div>
  )
}
