# ADR-0030: Aceternity UI, Magic UI and React Bits for the landing animations

- **Status:** Accepted
- **Date:** 2026-12-12
- **Decision ids:** A29

## Context
ADR-0029 limited the Features card animations to React Bits components that use only Motion or no dependency at all. The owner then asked for better-looking animations and allowed any animation library: Aceternity UI, React Bits or others. The landing is the portfolio's first impression (R2, R7).

## Problem
Which libraries may the landing use, how are their components brought in, and how do they fit the flat (D11), illustration (D22), motion (D12) and accessibility (R19) rules?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Libraries | React Bits only (ADR-0029); **Aceternity UI, Magic UI and React Bits**; any library | The three named, which cover the effects wanted. Another library needs a line in this ADR first |
| Dependencies | **Prefer components that need only `motion`** (already installed); allow GSAP, three.js and so on freely | Motion-only components first. A component that needs a new npm package is proposed to the owner first and listed here |
| Bringing them in | `shadcn add` from their registries; **copy the registry source by hand** | By hand, like ADR-0029: the registries point `cn` at `@/lib/utils` and some list older `motion` versions |

## Decision
**Rules**
- Components are copied from the library's registry into `shared/components/animations/<kebab-name>.tsx`, with a header naming the source and the `eslint-disable` line. They are third-party code: behavior isn't refactored, and they're exempt from the no-arbitrary-values and motion-token rules.
- Styling is adapted to shadcn and the design system, as ADR-0029 allows: tokens instead of hex colors, no built-in typography, project import paths. Each change is marked `Coordify:` and listed in the file header.
- A behavior change is allowed only to fix a real bug, and it's called out the same way (for example, `following-pointer.tsx` measures its box on every move).
- Check every new component for render-time randomness (`Math.random()` while rendering). Next.js rejects it in prerendered client code (see ADR-0029).
- Callers keep the landing rules: loops pause off-screen, effects stop or show their finished state under reduced motion (both through `useOnScreenMotion` in `shared/hooks/`), and everything decorative stays `aria-hidden` with nothing focusable.

**First use: the Features section** (all `motion`-only, no new npm package)
| Component | Library | Where | Adaptations |
|---|---|---|---|
| `MagicCard` | Magic UI | Every Features card, through `SpotlightSurface` (`shared/components/animations/spotlight-surface.tsx`): a cursor spotlight with a soft `--primary` border glow. The shadcn `Card` inside is transparent and ring-less, because MagicCard draws the surface and border. The Pricing cards use it too (ADR-0038) | Token colors, the glow a primary/border blend; `h-full` content wrapper; layers at `inset-0`, so no unlit 1px strip shows inside the border |
| `TextGenerateEffect` | Aceternity | Every landing section heading (`(marketing)/_components/section-heading.tsx`) resolves word by word from blur when first seen, in about 0.7s | Span wrappers (valid inside `h2`); no built-in colors or type; a `stagger` prop (the gap between words, default 0.2s as upstream) |
| `TypingAnimation` | Magic UI | The chat card: the person's message is typed with a caret | No display-size leading/tracking. Its caret uses `animate-blink-cursor`, added to `globals.css` `@theme` |
| `AnimatedBeam` | Magic UI | The AI card's Explain mode: a `--primary` pulse flows along Bookings → Queue → Reminders. The beams get a box that spans just that path, so the sweep runs along it | Token colors; refs accept SVG anchor points |
| `BorderBeam` | Magic UI | The Versions card: a beam circles the "In review" sheet's border while it's at the front of the deck. The Pricing section's Pro card: one lap every 8s over its border (ADR-0038) | Token colors |
| `FollowerPointerCard` | Aceternity | The canvas card: your cursor becomes a "You" presence cursor (`presence-7`) | Colors from `--pointer-color`; presence-label pill; the measure-on-move bug fix (which also removes a render-time `Math.random()`) |
| `Timeline` | Aceternity | The How it works section (ADR-0034): a `--primary` beam fills the line with the scroll, beside pinned step titles | No demo header or typography; token colors; `scaleY` beam instead of a measured `height` (bug fix, D12); caller's sticky offset, `z-10`; per-entry `marker`; `isStatic` for reduced motion; spacing tokens |
| `NumberTicker` | Magic UI | The Workspace section's Insights tab (ADR-0037): the stat tiles count up from 0 when the tab opens. The Pricing prices count to the new value when the billing switch changes (ADR-0038) | `cn` path; no built-in colors or tracking; an optional `spring` prop (upstream default), so the landing passes `MOTION.numberSpring` (~0.9s) instead of the ~2.6s upstream count |
| `TextHoverEffect` | Aceternity | The landing footer (ADR-0039): the outlined "Coordify" wordmark draws in once it scrolls into view, then a `--primary` glow follows the cursor across the letters | Token colors (`--border` outline, `--primary` reveal); no built-in typography (`fontSize` prop in viewBox units); `viewBox` and `className` props; ids from `useId` (bug fix); `isStatic` for reduced motion |

## Reasoning
These libraries give the polished, product-like motion the owner asked for, and nearly everything they offer runs on Motion, which the project already uses, so the bundle gains no new runtime. Keeping the ADR-0029 vendoring rules (copy, mark, restyle) keeps their code reviewable and their look on our tokens.

## Trade-offs and consequences
- **Design exceptions (landing only):** the spotlight, border glow and beams are gradients of light, which D11 (no shadows) and D22 (no gradients) don't cover. They are allowed on the landing page only and never at rest: the spotlight needs a cursor, the beams run only while on screen, and under reduced motion none of them shows. Don't reuse them in the app.
- **Reduced motion:** the spotlight is switched off by color (border-colored gradient), not by size, because MagicCard's style template drops a `0` size and invalidates the whole background.
- **Bundle:** six more client components on the landing. They're small (60–240 lines each) and Motion is already loaded.
- **Maintenance:** registry sources can change. Re-vendor by comparing against the `Coordify:` list in each file header.
