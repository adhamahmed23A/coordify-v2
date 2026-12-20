# ADR-0018: Warm gray + indigo, near-black dark, flat, shadcn token names

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** D4, D5, D6, D11, D15, D23

## Context
The personality is warm and approachable (D1), the default theme is dark (D3), the references are Notion and Linear (R11), and diagrams and presence need their own colors (D7, D18).

## Problem
What is the color system, how is depth shown, and how are tokens named?

## Alternatives considered
| Topic | Options shown | Chosen |
|---|---|---|
| Accent | Terracotta, **indigo/violet**, teal, amber | Indigo: no clash with semantic colors, a strong selection color, safe contrast |
| Grays | **Warm (stone)**, pure neutral, accent-tinted | Warm: carries the friendly personality |
| Dark style | Warm charcoal, neutral dark, **near-black** | Near-black, warm-tinted to match the grays |
| Elevation | Borders + overlay shadows, soft shadows, **flat borders only** | Flat |
| Floating panels without shadows | **Raised surface + strong border**, shadow exception | Raised surface + strong border |
| Token names | **shadcn names extended**, own scheme | shadcn names extended |

## Decision
The token values and rules are in [design-system.md § 3](../design-system.md#3-color-tokens), including the new tokens `surface-raised`, `border-strong`, success, warning and info, `diagram-*` and `presence-*`.

## Reasoning
Warm neutrals supply the personality, indigo supplies the clarity, and flat surfaces keep the canvas calm. Keeping shadcn's names means its components work as they are.

## Amendment (2026-12-12, card closer to the background)
The owner wanted cards to sit closer to the page background everywhere. `--card` (and `--sidebar`, which mirrors it) moved about halfway toward `--background`: light `1 0 0` → `0.992 0.001 75`, dark `0.18 0.005 50` → `0.165 0.005 50`. Cards now separate mainly by their border, which suits the flat rule (D11). The step order `background` → `card` → `surface-raised` is unchanged, and floating surfaces keep their stronger step. Text on the new card still passes AA: foreground 17.1:1 / 17.7:1, muted-foreground 4.96:1 / 7.45:1, primary 5.28:1 / 6.46:1 (light / dark).

## Amendment (2026-12-12, card equals the background)
Later the same day the owner went further: `--card` is now `var(--background)` in both themes (and `--sidebar` is `var(--card)`), so cards are the page color and separate by their border alone (D11). The surface steps are now `background` = `card` → `surface-raised`: floating surfaces still stand out by their raised step and `border-strong` (D15). Every text pair already passes on `--background`, so contrast is unchanged. A card that needs its own surface for a reason should use `bg-surface-raised`, not a new card color.

## Trade-offs and consequences
- Without shadows, separation depends on surface steps and borders, so contrast between steps must be verified (O2).
- Indigo is reserved for selection and focus, so it is excluded from the diagram palette.
