"use client"

import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"

import Silk from "@/shared/components/animations/silk"

type SilkSettings = {
  color: string
  speed: number
  scale: number
  sheen: number
  depth: number
  glow: number
  noise: number
  fade: number
  interaction: number
  dpr: number
}

/**
 * Reads Silk's settings from the tokens on .hero-silk in (marketing)/styles.css.
 * `color` is the element's computed color (set from --silk-color), which the
 * browser resolves to an absolute color that Silk's canvas can parse.
 */
function readSettings(el: HTMLElement): SilkSettings {
  const style = getComputedStyle(el)
  const num = (name: string) => parseFloat(style.getPropertyValue(name)) || 0
  return {
    color: style.color,
    speed: num("--silk-speed"),
    scale: num("--silk-scale"),
    sheen: num("--silk-sheen"),
    depth: num("--silk-depth"),
    glow: num("--silk-glow"),
    noise: num("--silk-noise"),
    fade: num("--silk-fade"),
    interaction: num("--silk-interaction"),
    dpr: num("--silk-dpr"),
  }
}

/** Faint, fading Silk background behind the landing hero (ADR-0028). Decorative only */
export function HeroSilk() {
  const ref = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const [settings, setSettings] = useState<SilkSettings | null>(null)

  // Re-read the tokens when the theme changes: --silk-color and the opacity differ per theme
  useEffect(() => {
    const el = ref.current
    if (!el || !resolvedTheme) return
    const frame = requestAnimationFrame(() => setSettings(readSettings(el)))
    return () => cancelAnimationFrame(frame)
  }, [resolvedTheme])

  return (
    <div ref={ref} className="hero-silk" aria-hidden="true">
      {settings && (
        <Silk
          color={settings.color}
          lightMode={resolvedTheme === "light"}
          speed={settings.speed}
          scale={settings.scale}
          sheen={settings.sheen}
          depth={settings.depth}
          glow={settings.glow}
          noiseIntensity={settings.noise}
          fade={settings.fade}
          interactionStrength={settings.interaction}
          dpr={settings.dpr}
          clickRipple={false}
          mouseInteraction={true}
          
        />
      )}
    </div>
  )
}
