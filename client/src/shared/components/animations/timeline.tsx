"use client";

/*
 * Timeline, vendored from Aceternity UI (ui.aceternity.com, registry "timeline").
 * Third-party code (ADR-0030): don't refactor its behavior. It is exempt from
 * the project's no-arbitrary-values and motion-token rules. Configure it from
 * the caller: see app/(marketing)/_components/how-it-works-section/how-it-works-section.tsx.
 *
 * Adapted for Coordify (owner, 2026-12-14). Each change is marked `Coordify:`:
 *   1. No built-in look: the demo header ("Changelog from my journey"), the
 *      page background, font and title typography are removed. `title` accepts
 *      any node, so the caller renders its own heading and copy.
 *   2. Token colors: the base line is --border, the beam is --primary fading
 *      to transparent (no neutral, purple or blue), the marker backdrop is
 *      --background.
 *   3. The beam grows with `scaleY` (origin top) on a line that spans the
 *      whole list, instead of animating `height` up to a height measured once
 *      on mount. D12 animates transforms only, and the one-time measure went
 *      stale as the illustrations and fonts loaded (bug fix, ADR-0030).
 *   4. The sticky offset is the caller's (`stickyClassName`, default upstream
 *      `top-40`), and the sticky column sits at z-10 instead of z-40, below the
 *      landing header (z-20).
 *   5. Each entry may pass a `marker` that replaces the neutral dot (Coordify
 *      shows the step number there). The marker sits at the top of the title
 *      (`top-0`) instead of the middle of the column, because the caller's
 *      title is more than one line (a heading and its copy).
 *   6. `isStatic` draws the beam fully, unlinked from scroll: the caller sets it
 *      under prefers-reduced-motion.
 *   7. Spacing: row gaps use the spacing tokens instead of pt-10 / pt-40, the
 *      content drops pr-4 (the page padding is outside), and the unused
 *      `useMotionValueEvent` import is removed.
 */
/* eslint-disable */

import { useScroll, useTransform, motion } from "motion/react";
import React, { useRef } from "react";

// Coordify: project path for cn
import { cn } from "@/shared/lib/utils";

export interface TimelineEntry {
  // Coordify: any node (change 1)
  title: React.ReactNode;
  content: React.ReactNode;
  // Coordify: replaces the neutral dot (change 5)
  marker?: React.ReactNode;
}

interface TimelineProps {
  data: TimelineEntry[];
  className?: string;
  // Coordify: the caller's sticky offset (change 4)
  stickyClassName?: string;
  // Coordify: a full, still beam (change 6)
  isStatic?: boolean;
}

export const Timeline = ({ data, className, stickyClassName = "top-40", isStatic = false }: TimelineProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 10%", "end 50%"],
  });

  // Coordify: scale instead of a measured height (change 3)
  const scaleTransform = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    // Coordify: no demo header, background or font (change 1)
    <div className={cn("w-full", className)} ref={containerRef}>
      <div className="relative w-full">
        {data.map((item, index) => (
          <div
            key={index}
            // Coordify: spacing tokens (change 7)
            className="flex justify-start pt-group md:pt-section md:gap-10"
          >
            <div
              className={cn(
                "sticky flex flex-col md:flex-row z-10 items-center self-start max-w-xs lg:max-w-sm md:w-full",
                stickyClassName,
              )}
            >
              {/* Coordify: --background backdrop, optional marker at the top (changes 2 and 5) */}
              <div className="h-10 absolute left-3 md:left-3 top-0 w-10 rounded-full bg-background flex items-center justify-center">
                {item.marker ?? <div className="h-4 w-4 rounded-full bg-muted border border-border p-2" />}
              </div>
              {/* Coordify: the caller styles the title (change 1) */}
              <div className="hidden md:block md:pl-20">{item.title}</div>
            </div>

            {/* Coordify: no pr-4 (change 7) */}
            <div className="relative pl-20 md:pl-4 w-full">
              <div className="md:hidden block mb-stack">{item.title}</div>
              {item.content}
            </div>
          </div>
        ))}
        <div
          // Coordify: spans the list instead of a measured height; --border base line (changes 2 and 3)
          className="absolute md:left-8 left-8 inset-y-0 overflow-hidden w-[2px] bg-linear-to-b from-transparent via-border to-transparent to-99% [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]"
        >
          <motion.div
            style={
              isStatic
                ? { scaleY: 1, opacity: 1 }
                : {
                    scaleY: scaleTransform,
                    opacity: opacityTransform,
                  }
            }
            // Coordify: --primary beam, grown from the top (changes 2 and 3)
            className="absolute inset-0 origin-top w-[2px] bg-linear-to-t from-primary from-0% via-primary/60 via-10% to-transparent rounded-full"
          />
        </div>
      </div>
    </div>
  );
};
