import { LucideProvider } from "lucide-react";
import type { ReactNode } from "react";

const STROKE_WIDTH=1.5
/**
 * Provider for the icon stroke width to be consistent across the project
 * (a constant 1.5px line at every icon size).
 *
 * Icon size is NOT set here: change the --icon-size token in
 * src/shared/styles/globals.css. shadcn components size icons with CSS,
 * which always beats the width/height attributes a provider would set.
 */
export function IconProvider({ children }: { children: ReactNode }) {
  return (
    <LucideProvider strokeWidth={STROKE_WIDTH} nonScalingStroke>
      {children}
    </LucideProvider>
  );
}
