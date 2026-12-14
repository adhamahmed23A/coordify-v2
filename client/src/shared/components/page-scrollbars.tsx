"use client"

import { useEffect } from "react"
import { OverlayScrollbars } from "overlayscrollbars"

/**
 * The page's scrollbar (ADR-0033): OverlayScrollbars on <body>, so the
 * scrollbar floats over the content (no gutter) and shows only while you
 * scroll. <html> stays the native scroll container, so window.scrollTo,
 * anchor links, smooth scrolling and sticky elements work as before.
 * The look is the os-theme-coordify block in globals.css. Renders nothing.
 */
export function PageScrollbars() {
  useEffect(() => {
    const instance = OverlayScrollbars(document.body, {
      scrollbars: {
        theme: "os-theme-coordify",
        // Visible while scrolling, hidden 1s after the last scroll
        autoHide: "scroll",
        autoHideDelay: 1000,
        // Clicking the track pages toward the click, like a native scrollbar
        clickScroll: true,
      },
    })
    return () => instance.destroy()
  }, [])

  return null
}
