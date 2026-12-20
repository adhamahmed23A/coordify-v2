# ADR-0026: Motion for the landing entrance animation

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A25

## Context
The landing hero has a staggered entrance: the announcement pill, heading, description and buttons fade in and rise 8px, 60ms apart. It was first built as CSS keyframes in `(marketing)/styles.css`. The owner asked for it to use Framer Motion instead, which is now published as `motion`.

## Problem
How do we animate the landing page with Motion without turning the hero into a client component, and while keeping the motion rules (D12)?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| A. CSS keyframes (previous) | No JavaScript. Visible before hydration | Not the owner's choice. Staggering needs one class per step |
| B. `motion` (`motion/react`) behind one small client wrapper | The owner's choice. Declarative stagger, reduced-motion support built in. The hero stays a server component | A new dependency. Animated elements are hidden until hydration |
| C. `framer-motion` | Same API | The old package name. New docs use `motion` |

## Decision
Option B. `motion` 15 is installed, imported from `motion/react`.
- One client component, `shared/components/animations/fade-up.tsx` (`FadeUp`), wraps Motion. Motion wrappers live in that `animations/` folder. Server components render it with `as` (`div`, `h1`, `p`) and `step` (each step starts `MOTION.stagger` later, 100ms since 2026-12-12). Nothing else imports Motion directly.
- Durations and easing mirror the D12 tokens (`--duration-slow`, `--ease-out`; values in design-system § 8) as numbers. Change both places together.
- `MotionConfig reducedMotion="user"`: under `prefers-reduced-motion`, the movement is dropped and only the fade stays, as D12 requires.
- The announcement's shiny text stays in CSS. It's a paint-only loop that needs no JavaScript.

## Reasoning
The owner chose Motion. Keeping it behind one wrapper limits the client boundary to the animated elements, so the page and hero stay server-rendered, and it leaves a single place to change if the animation library changes.

## Amendment (2026-12-11, project-wide)
The owner made Motion reusable across the whole project, not only the landing page:
- **Tokens:** `shared/lib/motion.ts` exports `MOTION` (durations `fast`/`base`/`slow`, `ease.out`, `stagger`, `offsetY`), mirroring the D12 CSS tokens. Motion code reads its numbers from there, never inline.
- **Reduced motion:** `shared/providers/motion-provider.tsx` (`MotionProvider`, `MotionConfig reducedMotion="user"`) wraps the app in the root layout, so every Motion component is fade-only under reduced motion. Wrappers don't add their own `MotionConfig`.
- **`FadeUp`** accepts more tags (`div`, `section`, `header`, `footer`, `article`, `ul`, `li`, `span`, `p`, `h1`–`h3`), an `id`, and `inView` to animate once when scrolled into view (for content below the fold).
- New Motion wrappers go in `shared/components/animations/`. Features use those wrappers rather than importing `motion/react` directly, and keep D12: opacity and transforms only, durations from `MOTION`.

This replaces the last consequence below ("only the landing page uses them").

## Trade-offs and consequences
- The animated elements are server-rendered at almost zero opacity and appear only after hydration. On a slow connection the heading shows later than it did with CSS, which can delay Largest Contentful Paint. Revisit this if LCP becomes a problem, for example by not animating the `h1`.
- Motion adds client JavaScript to the landing page.
- Motion's JavaScript animations are not affected by the global reduced-motion CSS rule. Reduced motion is handled by `MotionConfig` instead.
- ~~Use Motion only through `FadeUp`, or a sibling wrapper in `shared/components/animations/`, and only on the landing page.~~ Superseded by the project-wide amendment above.
- Server-rendered pages that use `FadeUp` hide its content until hydration. Don't wrap content people need immediately (an error message, the main data of an app screen) in an entrance animation.
