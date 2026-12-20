# ADR-0032: Named classes for repeated styles, scoped by where they repeat

- **Status:** Accepted. Amends A23 (class names in the JSX) and extends ADR-0024
- **Date:** 2026-12-13
- **Decision ids:** A31

## Context
The same Tailwind combinations were being re-typed in several places, such as the heading recipe `text-2xl font-semibold tracking-tight text-balance` on the landing section headings and the auth page titles. The owner wants repeated styles collected under one name for consistency. They don't want a named class for every styled element, and they don't want third-party components restyled.

## Problem
When does a style get a name, and where does that name live?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| Keep everything as utilities in the JSX (A23) | Everything visible in place | The same recipe re-typed, with drift |
| A named class for every styled element | No utilities in the JSX | One-use names everywhere; two files to read for every element |
| CSS Modules / class constants in TS | Scoped names / keeps IntelliSense | No shared vocabulary; still one name per element |
| **Name only what repeats, at the scope where it repeats** | Consistency where it matters; one-offs stay readable in place | A judgment call on "repeats"; named classes and tailwind-merge don't mix (below) |

## Decision
A combination of classes gets a name **only when it's used more than once**. Where the name lives depends on where it repeats:

| Repeats… | Lives in | Form | Example |
|---|---|---|---|
| Inside one feature only | `features/<feature>/styles.css` | `.<feature>-name` class with `@apply` | `.auth-card`, `.auth-switch-link` (both auth pages) |
| In more than one feature or area | `shared/styles/globals.css`, "Shared patterns" block | `@utility name` (takes variants, works in `@apply`) | `type-title` (landing section headings, auth page titles) |
| Once | The JSX | Utilities, as before | The auth layout's grid, the panel's surface |

- A feature stylesheet starts with `@reference "../../shared/styles/globals.css";` and is imported by the layout of the route that renders the feature (`app/auth/layout.tsx` imports `@/features/auth/styles.css`). Route groups without a feature keep their `styles.css` (ADR-0024). Token blocks that a component reads (e.g. `.auth-grainient`'s `--grainient-*`) live there too.
- Each named class has a comment that says where it's used. When a class drops to one use, it goes back inline. When a feature class starts repeating in a second feature, it moves to globals.css.
- **Third-party code is not restyled to match the system:** vendored React Bits / Magic UI / Aceternity files keep their own classes (ADR-0027). Stock shadcn files in `shared/ui/` stay untouched (ADR-0022).

## Reasoning
Naming only what repeats gives consistency where drift actually happens, without hiding one-off styles behind single-use names. Scoping by usage keeps feature styles with the feature and the global file small.

## Trade-offs and consequences
- **tailwind-merge can't see named classes.** Feature stylesheets are **unlayered**, so their rules beat the utilities inside stock components (Card's `ring-1`, CardTitle's `text-base`). That's how `.auth-card` removes the card's ring. In return, a utility added next to a feature class can't override a property the class sets: change the class instead.
- Shared patterns sit in the utilities layer. On a stock component, don't pass one that sets a property the component already sets (e.g. `type-title` on `CardTitle`): the winner would depend on CSS order. Wrap it in a feature class (`.auth-card-title { @apply type-title; }`).
- Applied to auth on 2026-12-13, then to the landing the same day: `(marketing)/styles.css` keeps only repeated combinations (`.marketing-body`, `.marketing-frameless`, `.marketing-panel-content*`, `.features-chat-bubble`, `.marketing-appear`, `.features-canvas-edge`, `.features-upload-progress`, `.features-version-sheet`) and CSS that utilities can't express (token blocks, masks, keyframes, container queries, `[data-*]` states, nested selectors); about 20 single-use classes went back inline. The header follows next, reviewed by the owner.
- A class that carries CSS utilities can't express stays in the stylesheet even with one use (e.g. `.hero-silk`'s token block and mask, `.features-canvas-stage`'s container-query zoom).
