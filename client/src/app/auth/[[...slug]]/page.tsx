import type { Metadata } from "next"
import { notFound } from "next/navigation"

// The tab title of the auth 404 (a nested not-found.tsx can't set metadata itself)
export const metadata: Metadata = {
  title: "Page not found · Coordify",
}

/*
 * Opt out of instant-navigation validation (Cache Components, dev only): this
 * page exists only to throw notFound(), so it can never render for Next to
 * validate, and isn't a real navigation target. The 404 still renders and streams.
 */
export const instant = false

/*
 * Any /auth URL without its own page lands here (/auth itself, since the
 * catch-all is optional, and a mistyped /auth/login) and shows
 * auth/not-found.tsx inside the auth layout. Real routes (sign-in,
 * sign-up…) are more specific, so they always win over this catch-all.
 */
export default function AuthCatchAll() {
  notFound()
}
