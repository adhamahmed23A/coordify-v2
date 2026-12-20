# ADR-0028: Silk shader background behind the landing hero

- **Status:** Accepted
- **Date:** 2026-12-12
- **Decision ids:** A27

## Context
The owner wanted a background shader behind the landing hero, using React Bits' `Silk` (TypeScript + Tailwind variant). It must fade so it doesn't compete with the hero copy, with less glow than the default. An earlier hand-written WebGL glow was tried and removed.

## Problem
How do we add Silk so it stays decorative, readable in both themes, and tunable without touching code?

## Decision
- `Silk` is vendored unchanged to `shared/components/animations/silk.tsx`, under the same rules as `LogoLoop` (ADR-0027): third-party code, not restyled, exempt from the no-arbitrary-values and motion-token rules. No new dependency: it uses raw WebGL2.
- A client wrapper, `(marketing)/_components/hero-silk.tsx` (`HeroSilk`), renders it behind the hero (`absolute`, `-z-10`, one screen tall, `aria-hidden`, `pointer-events-none`). The page wrapper is `relative isolate`.
- **Every setting is a CSS token** on `.hero-silk` in `(marketing)/styles.css` (ADR-0024): `--silk-color`, `--silk-opacity`, `--silk-speed`, `--silk-scale`, `--silk-sheen`, `--silk-depth`, `--silk-glow`, `--silk-noise`, `--silk-fade`, `--silk-interaction`, `--silk-dpr`. The wrapper reads them with `getComputedStyle` and re-reads them when the theme changes. The color is read from the element's computed `color`, so `color-mix()` and `oklch()` tokens resolve to something Silk's canvas can parse.
- **Theme:** dark uses `--primary` at 45% opacity. Light uses Silk's `lightMode` with a pale `--primary` tint (22%) at 32% opacity, because light mode shades the folds grey.
- **Fading:** a two-layer mask clears an ellipse behind the hero copy (wider on phones) and fades the silk out toward the bottom. Silk's own `fade` softens the edges.
- **Glow** is 0.08 (default 0.3). `dpr` is capped at 1 to keep it light. Click ripples are off; cursor interaction stays on at half strength.

## Reasoning
Vendoring follows the precedent of ADR-0027. Reading tokens from CSS keeps all tuning in one stylesheet, as the owner asked, and lets the look differ per theme and breakpoint without code changes.

## Amendment (2026-12-12, hero-sized)
The owner asked for the silk to cover only the hero, not one full screen, because it showed behind the Features heading below.
- `HeroSilk` now lives in `(marketing)/_components/hero-section/hero-silk.tsx` and is rendered **inside** `HeroSection`, which is `relative isolate`. The page wrapper is no longer `relative isolate`.
- `.hero-silk` drops `h-svh`. Its insets are the negative page padding on the top and sides (`calc(var(--page-padding-y) * -1)`, `calc(var(--page-padding-x) * -1)`) and 0 at the bottom. It still runs edge to edge and starts right under the header, and it ends at the hero's bottom edge, under the logo marquee.
- The mask is unchanged. Its percentages now apply to the hero's height, so the silk fades out over the marquee.

## Trade-offs and consequences
- **D12 exception:** a continuously flowing WebGL animation is neither opacity nor transform. It is limited to this decorative landing background. Silk stops flowing under `prefers-reduced-motion` and pauses when off-screen or in a background tab.
- **Cost:** Silk runs two shader passes (a quarter-size bloom pass and the composite) each frame and asks for the high-performance GPU (vendored, so not changed here). `--silk-dpr: 1` and the low glow keep it modest. Drop `--silk-glow` to 0 to skip the bloom pass entirely.
- Without WebGL2, Silk renders nothing and the page background shows.
- The settings appear one frame after hydration, then Silk's own intro fades the folds in.
