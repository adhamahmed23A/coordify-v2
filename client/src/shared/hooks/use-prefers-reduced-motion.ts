import { useMediaQuery } from "./use-media-query"

/**
 * True when the OS asks for reduced motion (D12). False on the server and
 * during hydration, then the real value (see useMediaQuery).
 * JavaScript animations that loop, follow the pointer or move things should
 * stop, or show their finished state, while this is true.
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)")
}
