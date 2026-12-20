import { useEffect, useState, type RefObject } from "react"

/**
 * True while the element is on screen (IntersectionObserver), false until it
 * is first observed. Use it to run decorative loops only while they can be
 * seen. It doesn't use Motion: Motion stays behind the animation wrappers (ADR-0026).
 *
 * const ref = useRef<HTMLDivElement>(null)
 * const inView = useInView(ref)
 */
export function useInView(ref: RefObject<Element | null>, rootMargin = "0px"): boolean {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return inView
}
