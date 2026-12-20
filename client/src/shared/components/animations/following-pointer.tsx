"use client";

/*
 * FollowerPointerCard / FollowPointer, vendored from Aceternity UI
 * (ui.aceternity.com, registry "following-pointer"). Third-party code
 * (ADR-0030): don't refactor its behavior. It is exempt from the project's
 * no-arbitrary-values and motion-token rules. Configure it from the caller: see
 * app/(marketing)/_components/features-section/canvas-illustration.tsx.
 *
 * Adapted for Coordify (owner, 2026-12-12). Each change is marked `Coordify:`:
 *   1. "use client" (it uses hooks) and `cn` from @/shared/lib/utils.
 *   2. Colors come from the caller's `--pointer-color` CSS variable (for
 *      example a presence color, D18), not hard-coded sky blue and a random
 *      palette. That also removes a Math.random() during render, which Next.js
 *      rejects in prerendered client code (see ADR-0029).
 *   3. The name pill matches Coordify's presence labels: smaller padding, medium weight.
 *   4. Bug fix (behavior): the original measured the card once on mount and
 *      corrected with the page scroll, so the pointer drifted after a resize or
 *      a layout shift (dismissing the banner moves the page). It now measures
 *      the card on every move.
 */
/* eslint-disable */

import React from "react";

import { motion, AnimatePresence, useMotionValue } from "motion/react";
// Coordify: project path for cn (change 1)
import { cn } from "@/shared/lib/utils";

export const FollowerPointerCard = ({
  children,
  className,
  title,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string | React.ReactNode;
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const ref = React.useRef<HTMLDivElement>(null);
  const [isInside, setIsInside] = React.useState<boolean>(false); // Add this line

  // Coordify: measure on every move instead of once on mount (change 4)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
  };
  const handleMouseLeave = () => {
    setIsInside(false);
  };

  const handleMouseEnter = () => {
    setIsInside(true);
  };
  return (
    <div
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      style={{
        cursor: "none",
      }}
      ref={ref}
      className={cn("relative", className)}
    >
      <AnimatePresence>
        {isInside && <FollowPointer x={x} y={y} title={title} />}
      </AnimatePresence>
      {children}
    </div>
  );
};

export const FollowPointer = ({
  x,
  y,
  title,
}: {
  x: any;
  y: any;
  title?: string | React.ReactNode;
}) => {
  return (
    <motion.div
      className="absolute z-50 h-4 w-4 rounded-full"
      style={{
        top: y,
        left: x,
        pointerEvents: "none",
      }}
      initial={{
        scale: 1,
        opacity: 1,
      }}
      animate={{
        scale: 1,
        opacity: 1,
      }}
      exit={{
        scale: 0,
        opacity: 0,
      }}
    >
      <svg
        stroke="currentColor"
        fill="currentColor"
        strokeWidth="1"
        viewBox="0 0 16 16"
        // Coordify: the caller's --pointer-color with a white edge (change 2)
        className="h-6 w-6 -translate-x-[12px] -translate-y-[10px] -rotate-[70deg] transform stroke-white text-[var(--pointer-color,#0ea5e9)]"
        height="1em"
        width="1em"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M14.082 2.182a.5.5 0 0 1 .103.557L8.528 15.467a.5.5 0 0 1-.917-.007L5.57 10.694.803 8.652a.5.5 0 0 1-.006-.916l12.728-5.657a.5.5 0 0 1 .556.103z"></path>
      </svg>
      <motion.div
        initial={{
          scale: 0.5,
          opacity: 0,
        }}
        animate={{
          scale: 1,
          opacity: 1,
        }}
        exit={{
          scale: 0.5,
          opacity: 0,
        }}
        // Coordify: --pointer-color background and presence-label sizing (changes 2 and 3)
        className={
          "min-w-max rounded-full bg-[var(--pointer-color,#0ea5e9)] px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-white"
        }
      >
        {title || `William Shakespeare`}
      </motion.div>
    </motion.div>
  );
};
