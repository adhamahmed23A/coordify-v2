"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

/*
 * next-themes renders an inline <script> that applies the theme before the
 * first paint. React 19 warns ("Encountered a script tag while rendering React
 * component") whenever it creates a <script> on the client, e.g. when the root
 * layout re-renders under the not-found boundary. Scripts React inserts never
 * run anyway, so on the client the script is marked as a data block
 * (application/json), which React doesn't warn about. On the server it keeps
 * its normal type, so it still runs before paint and prevents the theme flash.
 * next-themes already sets suppressHydrationWarning on it, so the type
 * difference doesn't warn during hydration. Drop this once next-themes ships a fix.
 */
const SCRIPT_PROPS = typeof window === "undefined" ? undefined : { type: "application/json" }

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider scriptProps={SCRIPT_PROPS} {...props}>
      {children}
    </NextThemesProvider>
  )
}
