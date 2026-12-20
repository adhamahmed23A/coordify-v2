# ADR-0025: 16px body text (`text-base`)

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** D31
- **Supersedes:** the `text-sm` = `text-base` = 15px part of ADR-0022 (decision 1, first bullet). The rest of ADR-0022 stands.

## Context
ADR-0022 made `text-sm` and `text-base` both 15px, so stock shadcn components render at the UI size unedited. Building the landing hero, the owner wanted body copy at 16px, and the hero subtitle had started using an arbitrary `text-[16px]`, which the guidelines forbid.

## Problem
How do we get 16px body copy without arbitrary values and without editing shadcn components?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| A. `--text-base` = 16px globally | One token. Inputs (`text-base md:text-sm`) get 16px on phones, which stops iOS from zooming in on focus | Changes every existing `text-base` use |
| B. A new landing-only token (`text-lead`) | No effect outside the landing page | Another step in the scale. Body copy elsewhere stays 15px |
| C. Keep `text-[16px]` on the element | No token change | Off-scale arbitrary value, against the guidelines |

## Decision
Option A, chosen by the owner. `--text-base` is 16px with a 24px line height. `text-sm` stays 15/22 as the UI size.

## Reasoning
shadcn components use `text-sm` for UI text, so the compatibility layer still holds: buttons, menus and labels stay 15px. `text-base` becomes the step for reading text, and shadcn's own mobile-input pattern (`text-base md:text-sm`) now does what it was designed for: 16px on phones, 15px from `md`.

## Amendment (2026-12-11, display sizes)
The landing hero heading uses two display steps above `text-3xl`: `text-4xl` (36/44) from `md` and `text-5xl` (48/56) from `lg`. They are defined in `globals.css` with looser line heights than Tailwind's defaults (40 and 48), so a two-line heading doesn't feel cramped. They are for the landing hero only. The same change sets `--tracking-tight` to −0.01em, the value the type scale always documented; until then Tailwind's −0.025em was in effect.

## Trade-offs and consequences
- Stock components that use `text-base` change size: today only the Sheet title (now 16px). Check new components for `text-base` when adding them.
- Inputs are 16px below `md` and 15px from `md`.
- `text-base` and `text-lg` (17px) are now only 1px apart. Use `text-lg` for headings and emphasis, never for body copy.
