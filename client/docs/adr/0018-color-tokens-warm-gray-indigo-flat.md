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

## Trade-offs and consequences
- Without shadows, separation depends on surface steps and borders, so contrast between steps must be verified (O2).
- Indigo is reserved for selection and focus, so it is excluded from the diagram palette.
