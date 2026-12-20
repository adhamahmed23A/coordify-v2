"use client";

/*
 * TextGenerateEffect, vendored from Aceternity UI (ui.aceternity.com, registry
 * "text-generate-effect"). Third-party code (ADR-0030): don't refactor its
 * behavior. It is exempt from the project's no-arbitrary-values and motion-token
 * rules. Configure it from the caller: see
 * app/(marketing)/_components/section-heading.tsx.
 *
 * Styling adapted to shadcn / the design system (owner, 2026-12-12). Each change
 * is marked `Coordify:` in the code:
 *   1. `cn` comes from @/shared/lib/utils.
 *   2. No built-in look: the hard-coded colors (text-black / dark:text-white),
 *      font-bold, text-2xl, tracking and mt-4 are removed. The text inherits
 *      from its parent, and `className` styles the wrapper.
 *   3. The wrappers are spans instead of divs, so the effect can sit inside a heading.
 *   4. `stagger` (seconds between words) is a prop, defaulting to the original
 *      0.2s, so a short heading can finish sooner.
 */
/* eslint-disable */

import { useEffect } from "react";
import { motion, stagger, useAnimate } from "motion/react";
// Coordify: project path for cn (change 1)
import { cn } from "@/shared/lib/utils";

export const TextGenerateEffect = ({
  words,
  className,
  filter = true,
  duration = 0.5,
  // Coordify: stagger is configurable, same default (change 4)
  stagger: staggerSeconds = 0.2,
}: {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
  stagger?: number;
}) => {
  const [scope, animate] = useAnimate();
  let wordsArray = words.split(" ");
  useEffect(() => {
    animate(
      "span",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
      },
      {
        duration: duration ? duration : 1,
        delay: stagger(staggerSeconds),
      }
    );
  }, [scope.current]);

  const renderWords = () => {
    return (
      // Coordify: span wrapper (change 3)
      <motion.span ref={scope}>
        {wordsArray.map((word, idx) => {
          return (
            <motion.span
              key={word + idx}
              // Coordify: inherits color (change 2)
              className="opacity-0"
              style={{
                filter: filter ? "blur(10px)" : "none",
              }}
            >
              {word}{" "}
            </motion.span>
          );
        })}
      </motion.span>
    );
  };

  // Coordify: one span wrapper with the caller's classes, no built-in look (changes 2 and 3)
  return <span className={cn(className)}>{renderWords()}</span>;
};
