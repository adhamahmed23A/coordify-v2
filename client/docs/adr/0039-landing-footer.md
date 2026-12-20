# ADR-0039: Landing footer with an outlined wordmark (Aceternity TextHoverEffect)

- **Status:** Accepted
- **Date:** 2026-12-14
- **Decision ids:** A38

## Context
architecture.md § 5 gives the `(marketing)` layout a "minimal public header and footer", but no footer existed: the landing ended at the Pricing cards. The owner asked for one in the same style as the sections above. Aceternity UI and React Bits were allowed (ADR-0030), and 21st.dev footers were the reference. The landing is the only public page (R18), so there are no Privacy or Terms pages to link to.

## Problem
What does the footer hold, where does it live, and what gives it a finish that matches the rest of the landing without adding weight?

## Alternatives considered
| Topic | Options | Chosen |
|---|---|---|
| Signature | **Aceternity `TextHoverEffect`** (outlined wordmark that draws in, `--primary` glow under the cursor); Magic UI `FlickeringGrid` wordmark (canvas loop); a plain wordmark; none | `TextHoverEffect` (owner): quiet at rest and needs only `motion`. The flickering grid keeps moving at rest |
| Closing CTA | **None**; a CTA band above the footer | None (owner): Pricing, directly above, already ends on "Get started" and "Start with Pro" |
| Section links | **The footer's own list**; one constant shared with `desktop-nav.tsx` and `mobile-nav.tsx` | Its own list (owner): the header files stay untouched |
| GitHub | **The profile URL, as in the banner**; a repo URL with "Report an issue" | The profile (owner). No issue link until there's a public repo |
| Legal links | Privacy / Terms; **none** | None: those pages don't exist (R18) |
| Separation from Pricing | A `border-t`; **a surface change** | `bg-muted/50` (owner: anything but a border) |

## Decision
**Files**
- `shared/components/footer/footer.tsx` (server), next to `header/`, with `FOOTER_CONTENT` holding every string and link (A23). `(marketing)/layout.tsx` renders it after `<main>`.
- `shared/components/footer/footer-wordmark.tsx` (client): the wordmark.
- `shared/components/animations/text-hover-effect.tsx`: Aceternity `TextHoverEffect`, vendored under the ADR-0030 rules.

**Separation from the last section:** no border (owner). The footer sits on a flat `bg-muted/50` surface that runs edge to edge, starting `mt-group` below Pricing (with the page's bottom padding, about one section gap). A change of surface color is how D11 separates surfaces without a border or shadow.

**Layout:** full width with `px-page`, so its edges line up with the header's. `pt-section`, `gap-group` between its rows.
1. A grid: two columns on phones, four from `lg`. The brand column takes two of them: the `Logo` (linked to the top), a one-line tagline (`text-base text-pretty text-muted-foreground`, `max-w-80`) and a GitHub icon button (`ghost`, `icon`, opens in a new tab). The link columns take the other two, inside one `<nav aria-label="Footer">`. **Product** has Features, How it works, Workspace and Pricing. **Account** has Sign in and Get started. Column titles are `text-caption font-medium`. Links are `text-sm text-muted-foreground`, turning `foreground` on hover.
2. A bar with a `border-t`: "© 2026 Coordify. A demo project." on the left. On the right, the `ThemeToggle` and a ghost "Back to top" link (`ArrowUp`). The year is fixed text, because reading the date while rendering would make the footer dynamic under `cacheComponents`.
3. The wordmark: "Coordify" outlined in `--border`, `font-semibold`, as wide as the content. Its `viewBox` ends just above the baseline, so the page's bottom edge cuts the bottom of the letters.

**Motion**
- `FadeUp inView`: brand at step 0, the columns at steps 1–2, the bar at step 3.
- The wordmark's outline draws itself once (4s) when it first scrolls into view, rendered only from then, like `SectionHeading`. Until then it is in the page but invisible, so its space is kept. Afterwards, a `--primary` glow follows the cursor across the letters. At rest it is a still outline.
- Under reduced motion it is a static outline: no drawing and no glow (`isStatic`).

**Vendoring (`TextHoverEffect`)**, each change marked `Coordify:`:
1. Token colors: `--border` outlines and a `--primary` reveal, replacing the five hex stops.
2. No built-in typography (Helvetica, `text-7xl`, `font-bold`). The caller sets the weight, and the size in viewBox units through `fontSize` (default 72, upstream's size).
3. `viewBox` and `className` props, so the caller can fit and crop a longer word.
4. Ids from `useId` instead of the fixed `textGradient` / `revealMask` / `textMask` (bug fix: two instances would point at each other's defs).
5. `isStatic` for reduced motion.

**Accessibility:** a `<footer>` landmark. Each column's list is labelled by its title (`aria-labelledby`). The GitHub icon link and the logo link have `aria-label`s. The wordmark is `aria-hidden` and not focusable, because the logo above already names the product.

## Reasoning
Most of the footer is plain text, in the same quiet style as the navbar, so it closes the page without competing with Pricing. The wordmark gives it the finish that 21st.dev footers have. It reuses the landing's light vocabulary (a `--primary` glow that needs a cursor, ADR-0030) and adds no dependency.

## Trade-offs and consequences
- The section links now live in three places (desktop nav, mobile nav, footer). A new section has to be added to all three.
- The wordmark's stroke is fixed in viewBox units (0.3), so it is very faint on phones, which have no hover glow either. It's decorative, so this is accepted.
- Ghost buttons hover to `muted`, so on the footer's `muted/50` surface their hover is fainter than elsewhere, most of all in light mode. Focus rings are unchanged.
- The crop of the wordmark is tuned to Geist's metrics. A different font or word needs a new `viewBox` in `footer-wordmark.tsx`.
- The motion exceptions in design-system § 8 now also cover the footer wordmark (landing only).
