# ADR-0023: Glass surfaces for floating headers

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** D29

## Context
The landing page gets a sticky header with a promo banner (D26), and content scrolls underneath it. The owner wanted the banner to look glassy, with reusable classes for the glass background and the content on it. The design system is flat (D11: no shadows).

## Problem
How do we add a glass look without breaking the flat, accessible system?

## Alternatives considered
| Topic | Options shown | Chosen |
|---|---|---|
| Look | **Subtle frost** (blur 12px, 70%), strong frost (24px, 50%), indigo-tinted | Subtle frost: calm, and text contrast stays safe |
| Classes | `glass`/`glass-content`, **`bg-glass`/`text-on-glass`**, `surface-glass`/`on-glass` | `bg-glass` / `text-on-glass` |
| Banner dismissal | Always shown, until reload, remembered (localStorage + pre-paint script) | **Until reload**: plain React state, no script, no storage |

## Decision
Two Tailwind utilities in `globals.css` (`bg-glass`, `text-on-glass`) driven by the tokens `--glass-blur` and `--glass-opacity`, with a solid fallback for `prefers-reduced-transparency`. No shadows. See [design-system.md § 16](../design-system.md#16-glass-d29-adr-0023).

## Reasoning
Translucency and blur aren't shadows, so D11 holds. Content on glass gets full-contrast text, so accessibility holds too.

## Amendment (2026-12-11)
The owner chose **primary-colored glass for all glass surfaces**: indigo-tinted frost (background + 15% primary, at 70%) with a faint indigo edge (`border-glass-edge`), replacing the neutral frost. Text stays `--foreground`, which still passes AA; muted text fails on it.

## Amendment (2026-12-11, hero announcement)
The owner chose glass for the landing hero's **announcement pill** (`bg-glass`, `border-glass-edge`, `text-on-glass`), although it does not float over content. It is a deliberate exception to the "only over content" rule: on the plain page background the pill shows as the indigo tint, without visible blur. Other non-floating surfaces still use `bg-card` or `bg-surface-raised`.

## Trade-offs and consequences
- `backdrop-filter` has a rendering cost. Use glass only on a few surfaces, like the header.
- Over very busy content, contrast depends on the 70% opacity. Don't lower it below that without a contrast check.
