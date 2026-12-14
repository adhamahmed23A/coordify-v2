import { useCallback, useSyncExternalStore } from "react"

/**
 * True while the CSS media query matches, and updates when it changes.
 * Returns false on the server and during hydration, then the real value,
 * so server and client markup always agree.
 *
 * const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
 */
export function useMediaQuery(query: string): boolean {
  // Stable per query: useSyncExternalStore re-subscribes whenever this function changes
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    [query],
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}
