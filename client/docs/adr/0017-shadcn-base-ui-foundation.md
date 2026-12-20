# ADR-0017: Keep shadcn (base-nova) on Base UI

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** T8

## Context
The repo was already set up with shadcn in the `base-nova` style, using Base UI primitives (not Radix), Tailwind 4, lucide icons and the `cn` package.

## Problem
Keep this foundation, or replace it?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Keep shadcn on Base UI** | Components are owned in the repo; accessible primitives; tokens drive the look | Generated components need small adaptations (text size, shadows, focus) |
| Replace with another library | — | Throws away existing work; less control over the look |

## Decision
Keep it. Primitives live in `src/shared/ui/`. Every added component is adapted to the design system (see the implementation guidelines § 3).

## Reasoning
It gives full ownership of the components, accessible behavior, and an easy fit with custom tokens.

## Amendment (2026-12-12, shadcn first)
The owner made shadcn's predefined components the main building blocks: whenever a shadcn component fits (`Card`, `Button`, `Badge`, `Dialog` …), it is added with the CLI and used, instead of a hand-built element with the same look. Hand-built UI is only for jobs shadcn has no component for. Callers may adjust a component through its `className` (for example, `text-base` for landing body copy, D31), but never edit the component file (ADR-0022). The rule is in the implementation guidelines § 5. First applied to the landing Features cards (ADR-0029).

## Trade-offs and consequences
- Each component added through the CLI needs review: `text-sm`→`text-base`, shadows removed, focus outline applied.
- **Amended by ADR-0022:** this per-component review is no longer needed. Stock components are used unedited, and tokens plus `shadcn-theme.css` handle the adaptation.
