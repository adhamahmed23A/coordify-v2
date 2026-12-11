# ADR-0022: shadcn compatibility layer: use stock components unedited

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** D24 (revised), D11, D15, D19
- **Supersedes:** ADR-0019

## Context
The original plan (ADR-0019, guideline § 3) was to edit every shadcn component after adding it: `text-sm` → `text-base`, remove shadows, swap ring focus for the outline. The project owner wants added components to match the design system **without modifying each one**.

A survey of 15 base-nova components showed the same patterns everywhere:
- `text-sm` as normal text
- `outline-none focus-visible:ring-3 ring-ring/50`
- `aria-invalid:ring-3`
- `ring-1 ring-foreground/10` as the edge of surfaces
- `shadow-md/lg`
- `bg-black/10` overlays
- `bg-destructive/10 text-destructive`

## Problem
How can stock components follow the design system with zero per-component edits?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| Edit each component (ADR-0019) | Explicit | Manual work on every add; lost when re-added with the CLI |
| Post-add codemod script | Automated | Fragile regexes; still modifies files |
| Custom shadcn registry | Pre-adapted components | Large effort to maintain |
| **Tokens + a small override layer** | Zero edits; one place; survives re-adding | A few `!important` rules; relies on shadcn's `data-slot` names |

## Decision
1. **Token changes** in `globals.css`:
   - `text-sm` = `text-base` = 15px, plus a new `text-caption` (13px)
   - shadow utilities removed (`--shadow-*: initial`)
   - light `--destructive` darkened to `0.53 0.20 27`, so destructive text passes AA on its 10% tint
2. **Override rules** in `shadcn-theme.css`: `!important` declarations inside `@layer base`, which beat later-layer utility classes:
   - the global focus outline, with menu items, options and popup containers excluded
   - no ring halos
   - `border-strong` edges on floating surfaces
   - `border` on cards
   - stronger overlays
3. `button.tsx` is restored to the stock version.

Details are in [design-system.md § 15](../design-system.md#15-shadcn-compatibility-layer-adr-0022).

## Reasoning
It gives the owner the requested workflow ("add and use") at the cost of one small, documented CSS file. Verified in a browser on stock Button and DropdownMenu: indigo 2px outline with 2px offset, no shadows, a `border-strong` popup edge, 15px items.

## Trade-offs and consequences
- `text-sm` no longer means "small". The 13px step is `text-caption`.
- The overrides depend on shadcn's `data-slot` naming (`*-content`, `*-popup`, `*-overlay`, `card`). If shadcn renames slots, the layer needs updating.
- Components with `transition-all` fade the focus outline in over about 150ms.
- Every override rule must map to a design decision, and the file stays small.
