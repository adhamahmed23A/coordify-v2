# ADR-0024: Route-group stylesheets for landing-only styles

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A24

## Context
The landing page needs styles that nothing else uses, such as entrance animations (`@keyframes`) and named compositions like the hero announcement pill. Until now `shared/styles/globals.css` was the only stylesheet, and A23 kept every class name in the JSX. The owner chose to keep landing-only styles in a stylesheet of the `(marketing)` route group.

## Problem
Where do styles used only by one route group live, and how do they reach the design tokens without duplicating Tailwind?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| A. Everything in the JSX, keyframes in `globals.css` | One stylesheet. Every class is visible where it is used | Landing-only keyframes and rules leak into the global file loaded on every page |
| B. One `styles.css` per route group, imported by its layout, starting with `@reference` | Landing-only CSS stays with the landing page. Named classes keep long JSX readable | A second place to look for styles. Classes in CSS are not visible in the JSX |
| C. CSS Modules per component | Scoped class names | A new pattern, and `@apply` in modules needs a `@reference` in every file |

## Decision
Option B.
- A route group may have **one** `styles.css` next to its `layout.tsx`, imported by that layout. Today only `(marketing)` has one.
- It starts with `@reference "../../shared/styles/globals.css";`. It never uses `@import "tailwindcss"` or imports the other global files: those would emit Tailwind a second time and override `globals.css`.
- It holds only styles used inside that route group: keyframes, and named classes built with `@apply` from token utilities. Prefix keyframe names with the group (`marketing-…`).
- Tokens, utilities and anything reusable stay in `globals.css`. Spacing, color and motion rules (D12, D27) apply here too: tokens only, opacity and transform animations only.

## Reasoning
It keeps landing-only CSS out of the global file without introducing a new tool (R18: the landing page is the only public page). `@reference` gives access to tokens and custom utilities (`gap-*`, `bg-glass`) without emitting CSS.

## Trade-offs and consequences
- A23 is amended: in a route-group stylesheet, a class may live in CSS instead of the JSX. Content (copy, URLs, labels) still lives in the `_CONTENT` object.
- Reduced motion is still handled by the global rule in `globals.css`. Animations here need no extra media query.
- `folder-structure.md` and `implementation-guidelines.md` are updated in the same change.
