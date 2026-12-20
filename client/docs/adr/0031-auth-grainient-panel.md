# ADR-0031: Grainient gradient in the auth pages' visual panel

- **Status:** Accepted
- **Date:** 2026-12-13
- **Decision ids:** A30

## Context
The auth pages (sign-in, sign-up) have two columns from `lg`: the form on the left and a visual panel on the right. The owner asked for a React Bits shader in the panel, chose the gradient one ("Grainient"), first asked for overlay content on top of it, then removed it (2026-12-13): the panel is the gradient only.

## Problem
Which background goes in the panel, and how does it stay on brand, readable and cheap?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| Ripple Grid (dots) | Reads as a diagram canvas | Busier; not the owner's pick |
| Threads | Very calm | No light mode; weaker link to the product |
| Silk again | Already vendored | Landing-only by design-system § 8; the auth pages would look like the landing |
| **Grainient** | Owner's choice. Soft, grainy gradient; a palette of any length; no dependencies | Fills the whole panel (opaque canvas) |

## Decision
- `Grainient` is vendored unchanged to `shared/components/animations/grainient.tsx`, under the same rules as `Silk` and `LogoLoop` (ADR-0027, ADR-0028). It has no dependencies, only raw WebGL2.
- A client wrapper, `features/auth/components/layout/auth-grainient.tsx` (`AuthGrainient`), renders it `absolute inset-0 -z-10` inside the panel, `aria-hidden`, without pointer events on the wrapper.
- **Every setting is a CSS token** on `.auth-grainient` in `features/auth/styles.css` (ADR-0032): `--grainient-color-1` … `-5`, `--grainient-angle`, `-speed`, `-flow`, `-silk`, `-grain`, `-stir`, `-saturation`, `-dpr`. The wrapper reads them with `getComputedStyle` and again when the theme changes. Each color is resolved through the element's `color`, so `var()`, `color-mix()` and `oklch()` reach the canvas as colors it can parse.
- **Palette:** a ramp from `--background` to `--primary`, mixed with `color-mix()`, so it stays in the indigo accent (D4) and meets the page softly. Light: page color up to full `--primary`. Dark: near-black into indigo with a pale indigo highlight. Grainient's own `lightMode` isn't used: each theme supplies its own ramp.
- **Calm:** speed 0.5, grain 0.06, cursor stir 0.6, click swirl off, `dpr` 1.
- **Desktop only:** the wrapper mounts the shader only from `lg` (`useMediaQuery`), where the panel shows, so phones never create a WebGL context.
- **Panel** (`features/auth/components/layout/auth-panel.tsx`, `AuthPanel`): an inset `rounded-xl bg-muted` surface holding only the gradient, `aria-hidden` (decorative). The gradient fades out across the panel's left half, full height (`mask-l-from-50%`), so it melts into the page behind the form (owner, 2026-12-13). No overlay content (owner, 2026-12-13).

## Reasoning
It follows the Silk precedent (vendored, token-tuned, decorative), so there's nothing new to learn. The token palette ties the gradient to the theme without code changes.

## Trade-offs and consequences
- **D12 exception:** a continuously drifting WebGL gradient. Limited to this decorative panel. Grainient stops drifting under `prefers-reduced-motion`, and pauses off-screen and in background tabs.
- **Cost:** two passes per frame (field + composite). `dpr` 1 and the desktop-only mount keep it modest.
- Without WebGL2 the panel shows its `bg-muted` fill.
