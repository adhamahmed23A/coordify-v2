"use client"

import { useState } from "react"
import { ArrowUpRight, X } from "lucide-react"

import { Button } from "@/shared/ui/button"

const BANNER_CONTENT = {
  message: "This application is a demo. Follow the progress on",
  link: {
    label: "GitHub",
    href: "https://github.com/adhamahmed23A",
  },
  dismissLabel: "Dismiss banner",
} as const

/**
 * Glassy promo banner at the top of the landing header (D26, D29).
 * Dismissing hides it until the next page load. While it is rendered,
 * data-slot="header-banner" makes --banner-height / --header-height include it.
 */
export function Banner() {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const { message, link, dismissLabel } = BANNER_CONTENT

  return (
    <div
      data-slot="header-banner"
      className="h-banner flex justify-center items-center border-b border-glass-edge bg-glass px-page text-caption text-on-glass"
    >
      <p className="min-w-0 m-auto flex items-center">
        <span className="truncate">{message}{" "}</span>
        <a href={link.href} target="_blank" rel="noopener noreferrer" className="shrink-0 transition-colors ">
          {link.label}
          <ArrowUpRight aria-hidden="true" />
        </a>
      </p>
      <Button
        variant="ghost"
        size="icon-xs"
        className="justify-self-end"
        aria-label={dismissLabel}
        onClick={() => setDismissed(true)}
      >
        <X />
      </Button>
    </div>
  )
}
