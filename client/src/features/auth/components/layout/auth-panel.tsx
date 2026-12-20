import { AuthGrainient } from "./auth-grainient"

/**
 * The auth pages' right column (lg and up): an inset panel filled with the
 * Grainient background (ADR-0031). Decorative only, so it's hidden from
 * assistive technology.
 */
export function AuthPanel() {
  return (
    <div aria-hidden="true" className="hidden lg:block">
      {/* The gradient fades out across its left half, full height, into the page behind the form */}
      <div className="relative isolate h-full overflow-hidden mask-l-from-50%">
        <AuthGrainient />
      </div>
    </div>
  )
}
