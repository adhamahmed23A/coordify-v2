# ADR-0027: Logo marquee with a vendored React Bits LogoLoop and react-icons

- **Status:** Accepted
- **Date:** 2026-12-12
- **Decision ids:** A26

## Context
The owner wanted a scrolling strip of brand logos under the landing hero, using React Bits' `LogoLoop` (TypeScript + Tailwind variant). Coordify is a portfolio piece (R2, R7), not a production launch, and the owner chose **real company brands** for it.

`LogoLoop` is a self-contained, roughly 1,000-line animation engine. It uses arbitrary Tailwind values and its own transition timings, which the implementation guidelines don't allow in Coordify code.

## Problem
How do we add the marquee without forking a large third-party component, while keeping Coordify's own code on tokens?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Logos | Tech stack ("Built with"), fictional brands, **real brands** | Real brands (owner's choice, portfolio only) |
| Icons | **`react-icons` (Simple Icons set)**, SVG files in `public/` | `react-icons`: icons inherit `currentColor`, so they work in both themes |
| Component | **Vendor unchanged**, adapt it to the design system | Vendor unchanged |

## Decision
- `react-icons` is installed. Brand logos come from `react-icons/si`.
- `LogoLoop` is copied unchanged to `shared/components/animations/logo-loop.tsx`, with a header comment and `eslint-disable`. Like the shadcn primitives (ADR-0022), it is third-party code: don't restyle or refactor it, and it is exempt from the no-arbitrary-values and motion-token rules.
- All configuration lives in the caller, `(marketing)/_components/hero-section/brands-marquee.tsx`, which follows the project rules:
  - Content (names, icons, colors, aria label) in `BRANDS_MARQUEE_CONTENT`.
  - Sizes, colors and brand colors as tokens on `.brands-marquee` in `(marketing)/styles.css` (ADR-0024). The gap uses `--gap-section`. LogoLoop's `--logoloop-gap` and `--logoloop-logoHeight` are pointed at those tokens through its `style` prop.
  - Speed from `MOTION.marqueeSpeed` (40px/s).
  - The entrance uses `FadeUp` (step 4) instead of LogoLoop's own intro, so the hero enters as one sequence. Dragging is off.
- Logos rest in `--muted-foreground` and take their brand color on hover. Monochrome brands (Vercel, Notion, GitHub) go to `--foreground`.
- The copy makes no claim that these companies use Coordify (no "Trusted by" heading).

**Amendment (2026-12-12):** vendored React Bits components may now have their styling adapted to match shadcn and the design system, with each change marked `Coordify:` and listed in the file header (ADR-0029). Behavior stays as React Bits wrote it. `LogoLoop` itself is still unchanged.

## Reasoning
Vendoring keeps the component updatable from React Bits and avoids a slow, risky rewrite. Keeping every value in the caller and `styles.css` means the parts Coordify owns still follow the design system.

## Trade-offs and consequences
- **Brands:** real logos imply an association that doesn't exist. This is acceptable for a portfolio demo, but replace or remove the strip before any production launch, and never add a "Trusted by" or "Used by" claim.
- `LogoLoop` handles reduced motion itself (speed 0) and pauses on hover and keyboard focus. Its internal transitions don't follow the D12 tokens.
- The hero `<section>` is `w-full`: the marquee's moving track is very wide, and without a definite width the section grew to fit it on small screens.
- Simple Icons removes brands on request (Slack is already gone). Check that an icon exists before adding a brand.
