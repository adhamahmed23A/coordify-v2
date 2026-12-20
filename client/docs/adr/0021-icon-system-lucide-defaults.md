# ADR-0021: Icon system: lucide with 1.5px constant stroke

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** D25

## Context
lucide is the icon library (T8, ADR-0017). By default, lucide icons use a 2px stroke on a 24px grid. shadcn components shrink them to 16px, which gives an inconsistent ~1.33px line. Size classes varied between components (`size-3`, `size-3.5`, `size-4`).

## Problem
How do icons stay visually consistent across the whole project?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Stroke width | **1.5**, 1.75, 2 (default) | 1.5: light and precise, matches the borders and Geist |
| Stroke scaling | **Constant** (`nonScalingStroke`), proportional (default) | Constant: same line weight at every size |
| Enforcement | **LucideProvider + size classes**, provider + `Icon` wrapper component | Provider only: one place, works inside shadcn components, no extra layer |

## Decision
- A `LucideProvider` (`shared/providers/icon-provider.tsx`) in the root layout sets `size={16}`, `strokeWidth={1.5}` and `nonScalingStroke` for every icon.
- Sizes come only from the scale in [design-system.md § 14](../design-system.md#14-icons-d25-adr-0021): 12, 14, **16**, 20, 24, 40px.
- Color, alignment, accessibility and motion rules are listed there too.

## Reasoning
One provider makes every icon consistent, including icons inside third-party or shadcn components, without changing their code.

## Trade-offs and consequences
- **Amended 2026-12-11:** the default size moved from the provider to the `--icon-size` CSS token (`globals.css`, base-layer `svg.lucide` rule). shadcn components size icons with CSS, which always beats the SVG attributes a provider sets, so the provider's `size` had no effect inside them. The provider now sets only the stroke. shadcn's per-variant icon sizes are kept.
- Tiny 12px icons look slightly denser with a constant 1.5px stroke. They're used rarely (badges).
- Stroke width is never overridden per icon. Changing it means a new ADR.
- `lucide-react` icons are client components, which they already were. The provider adds no extra client boundary for pages.
