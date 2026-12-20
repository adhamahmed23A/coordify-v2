# ADR-0013: next-themes, dark by default

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A15, D3

## Context
Light and dark modes are supported, with **dark as the default** (D3).
The theme must apply before first paint, without flashing the wrong theme, and without making the root layout dynamic (Cache Components).

## Problem
How is theme switching implemented?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **next-themes** | Inline pre-paint script; system/light/dark; persistence; documented by shadcn | Small dependency |
| Cookie-based, hand-rolled | No dependency | Makes the root layout dynamic, against the static shell |

## Decision
**next-themes** with `attribute="class"`, `defaultTheme="dark"`, `enableSystem`, and `suppressHydrationWarning` on `<html>`.

## Reasoning
Theming without a flash, while the root layout stays static.

## Trade-offs and consequences
- Components never branch on the theme in JavaScript to choose colors. Tokens handle it.
