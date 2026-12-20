# Design System Specification

> Gate 3, approved 2026-12-11. Items marked **Proposed** were not discussed one by one during discovery; they become final with Gate 5 approval.
> All color values are oklch (`L C H`). Every foreground/background pair must be checked for WCAG AA contrast when implemented (open item O2).

## 1. Design principles

1. **Warm and approachable** (D1). Coordify should feel friendly to non-technical people while staying a precise tool for engineers. Warmth comes from warm grays, friendly copy and illustrations, not from decoration.
2. **One visual language** (D2). Both user groups get the same tokens and components. Only the layout and content differ between the two experiences.
3. **Flat and quiet** (D11). Surfaces are separated by borders and surface color, never by shadows. Color is reserved for meaning: the accent, status, diagram types and people.
4. **Content first.** Diagrams, conversations and comments are the product. The UI chrome stays out of their way.
5. **Accessible by default** (R19). WCAG 2.1 AA, visible focus everywhere, and color never carries meaning on its own.

## 2. Visual identity

| Aspect | Decision |
|---|---|
| Personality | Warm & approachable, Notion-like (D1). Reference products are Notion and Linear (R11) |
| Accent | Soft indigo (D4) |
| Neutrals | Warm gray, stone/sand family (D5) |
| Default theme | Dark, a warm-tinted near-black (D3, D6). Light mode is fully supported |
| Elevation | Flat, borders only, no shadows anywhere (D11) |
| Shape | Medium radius, 8px base (D10) |
| Type | Geist and Geist Mono, 15px UI text, 16px body copy (D8, D9, D31) |
| Motion | Moderate and purposeful (D12) |
| Logo (D30) | lucide **Workflow** (components linked on a canvas, Coordify's core job) on a rounded primary tile, followed by the wordmark "Coordify" |

## 3. Color tokens

Token names follow shadcn's semantic naming, extended in the same style (D23).
The tokens live in `src/shared/styles/globals.css` (A18): values go in `:root` (light) and `.dark`, and `@theme inline` maps them to Tailwind utilities.

### 3.1 Core tokens (approved)

| Token | Light | Dark (default) | Used for |
|---|---|---|---|
| `--background` | `0.985 0.002 75` warm off-white | `0.145 0.004 49` warm near-black | App background, canvas background |
| `--foreground` | `0.216 0.006 56` | `0.97 0.001 106` | Primary text |
| `--card` / `--card-foreground` | = `--background` / = foreground | = `--background` / = foreground | Cards, panels, sidebar surface. The page color: cards separate by their border alone (ADR-0018 amendments, 2026-12-12) |
| `--popover` / `--popover-foreground` | = surface-raised | = surface-raised | Menus, popovers, dialogs |
| `--surface-raised` *(new)* | `1 0 0` | `0.225 0.006 56` | Floating canvas panels and toolbars (D15) |
| `--muted` / `--secondary` | `0.97 0.001 106` | `0.24 0.006 56` | Subtle fills, hover backgrounds |
| `--accent` | `0.92 0.003 75` | `0.32 0.006 56` | Highlight of the focused or active item in menus, selects and command lists. It is their focus indicator, so it must stay visible on `surface-raised` (1.27:1 light, 1.35:1 dark) |
| `--muted-foreground` | `0.54 0.013 58` | `0.709 0.010 56` | Secondary text, placeholders, icons |
| `--border` | `0.923 0.003 49` | `1 0 0 / 10%` | Default dividers and outlines |
| `--border-strong` *(new)* | `0.869 0.005 56` | `1 0 0 / 18%` | Floating elements, inputs on hover, emphasized edges |
| `--input` | `0.64 0.008 56` (3.23:1) | `1 0 0 / 35%` (3.14:1) | Form control borders. Must stay ≥3:1 (WCAG 1.4.11) |
| `--primary` | `0.54 0.19 279` | `0.68 0.15 279` | Primary actions, links, selection |
| `--primary-foreground` | `1 0 0` | `0.145 0.004 49` | Text and icons on primary |
| `--ring` | = primary | = primary | Focus outline (D19) |
| `--sidebar-*` | Mirrors card / foreground / border | Same | shadcn sidebar component |

**Scrollbars (ADR-0033):** the page scrollbar is an overlay (OverlayScrollbars on `<body>`, set up by `PageScrollbars` in the root layout): a 10px pill thumb in `--scrollbar-thumb` that floats over the content (no gutter), shows while scrolling and hides 1s after, stepping up on hover and while dragged (`os-theme-coordify` in `globals.css`). `--scrollbar-thumb` is a warm gray between `--background` and `--muted-foreground` (45% light, 35% dark). Inner scroll containers keep native scrollbars, thin and in the same thumb color. Native controls follow the theme (`color-scheme: light` / `dark`).

**Floating elements (D15):** a floating panel always pairs `bg-surface-raised` with `border border-border-strong`.
Because there are no shadows, the separation comes from that surface step plus the stronger border.

### 3.2 Semantic status tokens (Proposed values)

Each status has a **solid** pair (badges, filled buttons) and a **subtle** pair (banners, tinted backgrounds).

| Status | Token family | Light: solid / subtle bg / subtle fg | Dark: solid / subtle bg / subtle fg |
|---|---|---|---|
| Destructive | `--destructive`, `--destructive-foreground`, `--destructive-subtle`, `--destructive-subtle-foreground` | `0.53 0.20 27` / `0.97 0.02 25` / `0.50 0.19 27` | `0.68 0.19 25` / `0.25 0.06 25` / `0.80 0.11 25` |
| Success *(new)* | `--success…` | `0.52 0.13 150` / `0.96 0.03 150` / `0.45 0.12 150` | `0.70 0.15 150` / `0.24 0.05 150` / `0.82 0.12 150` |
| Warning *(new)* | `--warning…` | `0.77 0.15 75` / `0.97 0.04 85` / `0.50 0.11 65` | `0.80 0.15 80` / `0.26 0.05 75` / `0.86 0.12 85` |
| Info *(new)* | `--info…` | `0.52 0.12 235` / `0.96 0.025 235` / `0.47 0.12 240` | `0.70 0.12 235` / `0.24 0.05 240` / `0.82 0.09 235` |

Rules:
- Text on a solid warning background uses **dark** text in both modes, because amber is too light for white text.
- Info uses a sky-blue hue (235), deliberately apart from the indigo accent (279).
- A status is never shown by color alone. It always comes with an icon, a label, or both.

### 3.3 Diagram palette (D7)

Each architecture element type gets a fixed color **plus an icon**.
There are 8 hue slots. Indigo and violet are excluded, because indigo is reserved for selection and focus on the canvas.

| Slot | Hue | Light bg / border / fg | Dark bg / border / fg |
|---|---|---|---|
| `blue` | 250 | `0.96 0.03 250` / `0.75 0.10 250` / `0.42 0.12 250` | `0.26 0.05 250` / `0.55 0.10 250` / `0.85 0.08 250` |
| `cyan` | 210 | same L/C pattern, hue 210 | same pattern |
| `teal` | 180 | … hue 180 | … |
| `green` | 150 | … hue 150 | … |
| `amber` | 80 | … hue 80 | … |
| `orange` | 50 | … hue 50 | … |
| `rose` | 10 | … hue 10 | … |
| `slate` | 60, chroma 0.01 | warm neutral, for "other" or external | … |

Tokens follow the pattern `--diagram-<slot>-bg`, `--diagram-<slot>-border` and `--diagram-<slot>-fg`. The values above are **Proposed**.
**Open item O1:** the list of element types (service, database, queue and so on), and which slot each type gets, is decided before the node library is built.

### 3.4 Presence palette (D18)

Collaborator cursors, selection outlines and avatar rings use a **dedicated** palette of 10 hues.
It is kept separate from the diagram palette so that "Alice's cursor" never reads as "database".

| # | Hue | Value (Proposed) |
|---|---|---|
| 1 | red | `0.55 0.17 25` |
| 2 | orange | `0.55 0.15 50` |
| 3 | amber/brown | `0.52 0.12 75` |
| 4 | green | `0.52 0.14 145` |
| 5 | teal | `0.52 0.10 185` |
| 6 | cyan | `0.53 0.11 215` |
| 7 | blue | `0.52 0.16 255` |
| 8 | purple | `0.52 0.17 305` |
| 9 | magenta | `0.54 0.19 340` |
| 10 | pink | `0.56 0.18 0` |

The same values are used in both modes. Each must keep **white label text at ≥ 4.5:1**.
**Implemented 2026-12-12** as `--presence-1` … `--presence-10` in `globals.css` (`:root` only), with utilities `bg-presence-N`, `fill-presence-N`, `outline-presence-N` and so on. Checked: white labels 4.95–5.98:1, and every hue ≥ 3.3:1 against both page backgrounds. First used by the landing Live canvas card (ADR-0029).
Colors are assigned per user per session, in order of joining, wrapping after 10.
A collaborator is always identified by **name label + color**, never by color alone.

## 4. Typography

| Role | Font | Notes |
|---|---|---|
| UI and content | **Geist** (`--font-sans`) | Loaded with `next/font/google` in the root layout |
| Technical | **Geist Mono** (`--font-mono`) | IDs, code-like labels on nodes, keyboard shortcuts |
| Headings | `--font-heading` = Geist | Same family; hierarchy comes from size and weight |

**Weights:** 400 for body, 500 for UI labels, buttons and nav, 600 for headings and emphasis.

### 4.1 Type scale (D9, D24)

> Revised by ADR-0022 (replaces ADR-0019): stock shadcn components use `text-sm` for normal text, so `text-sm` **is** our 15px UI size. That way no component needs editing.

| Utility | Size / line height | Use |
|---|---|---|
| `text-xs` | 12 / 16 | Badges, timestamps, keyboard hints |
| `text-caption` | 13 / 18 | Secondary text, helper text, dense table cells |
| `text-sm` | **15 / 22** | **Default UI text** (what shadcn components use) |
| `text-base` | **16 / 24** | Body copy (landing text, longer reading). Inputs use `text-base md:text-sm`: 16px on phones (no iOS focus zoom), 15px from `md` (D31, ADR-0025) |
| `text-lg` | 17 / 24 | Section headings (h4), emphasized text |
| `text-xl` | 20 / 28 | h3 |
| `text-2xl` | 24 / 32 | h2 |
| `text-3xl` | 30 / 36 | h1, page titles. The landing hero heading on phones |
| `text-4xl` | 36 / 44 | Display: landing hero heading from `md` |
| `text-5xl` | 48 / 56 | Display: landing hero heading from `lg`. Not used in the app |

Sizes of 20px and up use `tracking-tight` (−0.01em, the `--tracking-tight` token; Tailwind's default would be −0.025em). The scale is defined in `src/shared/styles/globals.css` (`@theme`).

## 5. Spacing, radius and layout

| Token | Value |
|---|---|
| Spacing | Tailwind's default 4px scale (`1` = 4px) for component internals. Spacing between elements uses the gap scale below (D27) |
| `--radius` | `0.5rem` (8px). shadcn derives the others: `sm` ≈ 5px, `md` ≈ 6px, `lg` = 8px, `xl` ≈ 11px |
| Radius usage (Proposed) | Inputs, buttons and badges use `lg`. Cards and panels use `xl`. Avatars and presence dots are fully round |
| Breakpoints | Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 |
| Sidebar | 240px expanded, 48px collapsed (D13) |
| Top bar | 48px (workspace) |
| Landing header (D26) | Promo **banner** 32px + **navbar** 48px, landing page only. `--banner-size`, `--navbar-height`, `--header-height` (= banner + navbar). Utilities: `h-banner`, `h-navbar`, `pt-header`, `top-header` |
| Banner collapse (D26) | `--banner-height` is 0 unless an element with `data-slot="header-banner"` is on the page (CSS `:has()`). Dismissing the banner (× until the next page load) removes it and shrinks `--header-height` to 48px automatically |
| Page padding (D28) | `px-page`: 16px, 24px from `md`, 32px from `lg`. Use it on the header, sections, footer and main content so every edge aligns. `py-page`: 24px, 32px from `lg`, on the main content. Tokens `--page-padding-x` / `--page-padding-y`; values switch at the breakpoints by themselves |
| Content widths (Proposed) | Reading content such as chat and settings: max 720px. Standard pages: max 1200px. Canvas: full-bleed |

### Gap scale (D27)

Spacing **between elements** uses only these tokens, named by purpose. They're defined in `globals.css` (`--gap-*`) and registered as Tailwind spacing keys, so they work with `gap-*`, `space-x/y-*`, `p-*` and `m-*`.

| Class | Small screens | From `lg` (1024px) | Use |
|---|---|---|---|
| `gap-icon` | 6px | 6px | Icon ↔ its label |
| `gap-inline` | 8px | 8px | Items in a row: buttons, badges, avatar + name |
| `gap-field` | 8px | 8px | Label ↔ input ↔ hint |
| `gap-stack` | 16px | 16px | Stacked items: form fields, cards in a list |
| `gap-group` | 24px | **32px** | Groups within a section |
| `gap-section` | 48px | **80px** | Page and landing sections (also `py-section`) |

Rules:
- **Tokens only:** no raw Tailwind numbers (`gap-4`, `space-y-6`) for spacing between elements in Coordify code. Stock shadcn components keep their internal spacing (ADR-0022).
- The larger tokens switch at `lg` by themselves, so no responsive classes are needed.
- Because they're spacing keys, Tailwind also generates `size-icon`, `w-stack` and similar. **Never use those**; for icon size, see § 14.

### Z-index scale (Proposed)

| Layer | Value | Example |
|---|---|---|
| canvas-ui | 10 | Floating canvas panels and toolbar |
| sticky | 20 | Sticky headers |
| dropdown | 30 | Menus, popovers, selects |
| overlay | 40 | Dialog backdrop |
| modal | 50 | Dialogs, sheets |
| toast | 60 | Toasts |
| tooltip | 70 | Tooltips |

## 6. Elevation (D11, D15)

- **No `box-shadow` anywhere**, including dialogs, menus and canvas overlays.
- Depth comes in two surface steps: `background` (= `card`, since 2026-12-12) → `surface-raised`. Cards stand apart by their `border`; floating elements add the raised surface and `border-strong`.
- A dialog backdrop dims the page instead of casting a shadow: black at 50% in light mode, 60% in dark. Applied to every `*-overlay` slot by the compatibility layer (§ 15).
- Shadow utilities are removed from the theme, so `shadow-*` classes render nothing (§ 15).

## 7. Theme configuration (D3, A15)

- Light and dark modes are supported. The default is **dark**. Users can choose System, Light or Dark.
- next-themes is used with `attribute="class"`, `defaultTheme="dark"` and `enableSystem`, and the `<html>` element gets `suppressHydrationWarning`.
- Tailwind's dark variant is `@custom-variant dark (&:is(.dark *));`, which already exists in the token file.
- Components never check the theme in JavaScript to choose colors. They use tokens, and the tokens change with the class.

## 8. Motion (D12)

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 220ms | Hover, press, small color changes |
| `--duration-base` | 280ms | Overlays opening and closing (menus, dialogs, popovers) |
| `--duration-slow` | 340ms | Panels sliding, sidebar collapse, entrance animations |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | Default easing for all of the above |
| Stagger (Motion only) | 100ms | Delay between items of an entrance sequence (`MOTION.stagger`) |
| Scene tilt-in (Motion only) | 10° → 0, 24px → 0, 40% → 100% opacity over the first 30% of a scroll scene | The How it works screens entering, 1:1 with the scroll (`MOTION.sceneTiltIn`, ADR-0035) |

> Durations revised by the owner on 2026-12-12 (were 120 / 180 / 240ms, stagger 60ms). The same values live in `src/shared/lib/motion.ts` for Motion; change both together.
| Live-change highlight | 600ms fade | A teammate's change briefly tints the changed item with the primary color at low opacity, then fades out |

Rules:
- Animate opacity and transforms only. Never animate layout properties such as width, height or top.
  - One owner-approved exception: the landing announcement's **shiny text** (`.announcement-text` in `(marketing)/styles.css`) animates `background-position` of a gradient clipped to the text. It is paint-only on one short line, loops every 4s with a rest, and its resting frame is full-contrast `--foreground`. Don't reuse it in the app.
  - A second exception: the landing hero's **Silk** WebGL background (ADR-0028) flows continuously. It is decorative, stops under reduced motion and pauses off-screen. Don't reuse it in the app.
  - A third exception: the landing **Features card illustrations** (ADR-0029) use vendored React Bits components that cycle continuously (`LatticeLoader`, the `Stack` autoplay, the chat, AI and canvas scripts) or animate `filter: blur` (`BlurText`). They are decorative, rest on a readable frame under reduced motion and run only while on screen. Don't reuse them in the app.
  - A fourth exception (ADR-0030): the Features section's **light effects**. These are the cursor spotlight and `--primary` border glow on each card (Magic UI `MagicCard`), the heading resolving from blur (Aceternity `TextGenerateEffect`), the typed chat message with a blinking caret (`TypingAnimation`, `animate-blink-cursor`), the AI card's data-flow beam (`AnimatedBeam`), the "In review" border beam (`BorderBeam`) and your "You" cursor on the canvas (Aceternity `FollowerPointerCard`). None shows at rest or under reduced motion. Landing only.
  - A fifth exception (ADR-0031): the auth pages' **Grainient** panel background drifts continuously. It is decorative, mounts only from `lg`, stops under reduced motion and pauses off-screen. Auth pages only.
  - A sixth exception (ADR-0034, ADR-0035): the landing **How it works** section. Its timeline beam follows the scroll and each step number lights up as you reach it (a CSS scroll timeline, opacity only). Each step is an app screen built from stock shadcn components that tilts in gently (10°, 1:1 with the scroll) and steps through a few beats at scroll points: rows and messages appearing, a highlighter sweep, edges drawing in by scale, a cursor gliding, a pressed button, a notification. No pinning, no spring. Decorative and inert; under reduced motion each screen is flat and finished, and the beam is drawn in full. Landing only.
  - A seventh exception (ADR-0037): the landing **Workspace** tour moves to the next tab by itself every 9s while on screen, along a progress line that fills by a scale. It holds on hover over and focus in the tab list, stops when a tab is picked, has a pause button, and does not run under reduced motion; each tab's screen plays its beats once (rows and messages fading in, a cursor pressing Accept, counts ticking up, bars growing by scale) and rests on its last frame. Landing only.
  - The landing **Pricing** cards (ADR-0038) reuse the fourth exception's light effects: the cursor spotlight and border glow (`SpotlightSurface`), a `BorderBeam` looping around the Pro card, and the price counting to its new value (`NumberTicker`) when the billing switch changes. None shows under reduced motion. Landing only.
  - The landing **footer** wordmark (ADR-0039) reuses the fourth exception's light: its outline draws itself once when it scrolls into view, then a `--primary` glow follows the cursor across the letters (Aceternity `TextHoverEffect`). At rest it is a still outline; under reduced motion it is static. Landing only.
- In-page navigation (anchor links such as the navbar's "Features") scrolls smoothly: `scroll-behavior: smooth` on `html`. Route changes still jump to the top instantly (`data-scroll-behavior="smooth"` on `<html>`, Next 16).
- Under `prefers-reduced-motion: reduce`, nothing moves. Transitions become opacity-only, or instant.
- Live updates never steal focus or move the content the user is reading.
- `tw-animate-css`, which is already installed, provides enter and exit utilities for overlays.
- JavaScript animations use **Motion** (`motion/react`) through wrappers in `shared/components/animations/`, such as `FadeUp` (ADR-0026). Their numbers come from `MOTION` in `shared/lib/motion.ts`, which mirrors these tokens. `MotionProvider` in the root layout keeps every Motion animation fade-only under reduced motion.

## 9. Focus and interaction states (D19)

**Focus:** every focusable element shows `outline: 2px solid var(--ring); outline-offset: 2px;` on `:focus-visible`.
Text fields (Input, Textarea, Input group) are the exception: their outline hugs the field (`outline-offset: -1px`, covering the 1px border), so a focused field has one 2px indigo edge instead of a border, a gap and a second ring (ADR-0022 amendment, 2026-12-13).
It is an outline rather than a ring shadow, which keeps the no-shadow rule.
Stock shadcn components ship `outline-none focus-visible:ring-3`. The compatibility layer (§ 15) overrides that, so every component gets this outline without edits. Menu items and options are the exception: their background highlight is the focus indicator.

**State matrix:** every interactive component specifies all of these states.

| State | Treatment |
|---|---|
| Default | Base tokens |
| Hover | One step stronger fill (`muted`) or border (`border-strong`), in `--duration-fast` |
| Active / pressed | Slightly darker fill. Buttons move down 1px, except buttons that open popups |
| Focus-visible | 2px primary outline with a 2px offset |
| Disabled | 50% opacity, `pointer-events: none`, `aria-disabled` or `disabled` set |
| Invalid | `border-destructive`, `aria-invalid="true"`, and a message linked with `aria-describedby` |
| Loading | A spinner replaces or precedes the label, width stays the same, `aria-busy="true"`, and the control can't be clicked again |
| Selected *(canvas, lists)* | Primary-colored border or outline plus a `primary/10` background |

## 10. Components

The foundation is shadcn (`base-nova` style) built on **Base UI** primitives, with lucide icons (T8, ADR-0017).
**shadcn first:** whenever a shadcn component fits the job, add it with the CLI and use it instead of a hand-built element (ADR-0017 amendment, implementation guidelines § 5).
Primitives live in `src/shared/ui/`.

| Component | Variants / sizes | Notes |
|---|---|---|
| Button | `default` (primary), `outline`, `secondary`, `ghost`, `destructive`, `link`; sizes `xs`, `sm`, `default`, `lg`, `icon*` | Already in the repo. Only one `default` (primary) button per view region. Stock shadcn version, styled through tokens and the compatibility layer, except `outline`: see-through (`bg-transparent`) with a `border` edge; hover and open (`aria-expanded`) step up to `border-strong` + `muted` fill. Same classes in light and dark, no `dark:` overrides (2026-12-12) |
| Input, Textarea | default, invalid | Uses the `input` border, `border-strong` on hover, and the focus outline |
| Select, Combobox, Dropdown menu | — | Popover surface = surface-raised + border-strong |
| Dialog, Alert dialog, Sheet | — | Focus is trapped and returned on close. Destructive confirmations use Alert dialog |
| Tooltip | — | Only for non-essential hints, never the only place information lives. Opens on keyboard focus |
| Tabs | line style (Proposed) | Keyboard: arrow keys move between tabs |
| Card | `default`, `sm` | Stock shadcn `Card` (`shared/ui/card.tsx`) with `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`. `card` surface, ring colored `--border` by the compatibility layer (§ 15), no shadow. `CardTitle` is a `div`: put the heading element (`h2`/`h3`) inside it |
| Table | default, dense | Dense tables use `text-caption` |
| Badge | neutral, primary, success, warning, destructive, info | Uses the subtle status pairs |
| Avatar + presence ring | — | The ring color comes from the presence palette |
| Toast | success, error, info | Bottom-right (D21). Errors stay until dismissed. The library is open item O6 |
| Skeleton | — | Matches the final layout's shapes (D16) |
| Spinner | sm, md | For actions only (D16) |
| Empty state | with illustration, icon fallback | See § 11 |
| Sidebar | expanded, collapsed | 240 / 48px. The collapsed state shows icons with tooltips |
| Logo *(Coordify)* | `full` (tile + wordmark), `mark` (tile only, name as `sr-only` text); sizes `default`, `lg` | `bg-primary` tile with the icon in `primary-foreground`, `gap-inline`, semibold wordmark. `default` (navbar): 28px tile, `rounded-lg`, 16px icon, wordmark `text-lg`. `lg` (standalone, above the auth forms): 40px tile, `rounded-xl`, 24px icon, wordmark `text-xl tracking-tight`. The tile is decorative (`aria-hidden`); the name is always readable. `shared/icons/logo.tsx`. Favicon: `app/icon.svg`, the same tile in fixed `#5c59d9` with a white icon |
| Landing navbar *(Coordify)* | — | One `h-navbar` bar for every width (`shared/components/header/desktop-nav.tsx`). The navbar is **not** glass: it is a solid `bg-background` bar with a `border-b` edge, so the sticky header hides the content scrolling under it. Only the banner above it is glass (D29). The logo is always visible. Links and actions are `hidden lg:flex`; the links are ghost buttons (`buttonVariants({ variant: "ghost" })`) spaced `gap-inline`. Below `lg` (1024px), a hamburger (`lg:hidden`) opens a **top Sheet** (`mobile-nav.tsx`) with the logo, the links as 44px tap targets, a theme row and full-width CTAs. The Sheet is controlled, so links stay real links and close it on tap |
| Promo banner *(Coordify)* | — | Landing header only (D26). Glass surface (D29) with a `border-glass-edge` bottom edge, `text-caption text-on-glass`, one sentence with an inline underlined link and a ↗ icon (only the message truncates on narrow screens), × dismiss that hides it until the next page load (not remembered). `shared/components/header/banner.tsx` |
| Logo marquee *(Coordify)* | — | Landing hero only (ADR-0027). Vendored React Bits `LogoLoop` with `react-icons/si` brand logos, faded at both edges, max 1200px wide. Logos rest in `muted-foreground` and take their brand color on hover; it pauses on hover and focus, and stops under reduced motion. Tokens on `.brands-marquee` in `(marketing)/styles.css`. No "Trusted by" claim. `(marketing)/_components/hero-section/brands-marquee.tsx` |
| Hero background *(Coordify)* | — | Landing hero only (ADR-0028). Vendored React Bits `Silk` (WebGL2), faint (`--primary` tint, 32–45% opacity, glow 0.08), masked clear behind the hero copy and fading out toward the bottom. Sized to the hero section only: rendered inside it, edge to edge from under the header to the bottom of the logo marquee (ADR-0028 amendment). Light theme uses Silk's light mode. Decorative: `aria-hidden`, no pointer events, still under reduced motion. Tokens on `.hero-silk` in `(marketing)/styles.css`. `(marketing)/_components/hero-section/hero-silk.tsx` |
| Features section *(Coordify)* | — | Landing only (ADR-0029), `id="features"`. Four cards in a two-row bento from `lg` (row 1: Requirements chat wide + AI for engineers; row 2: Versions + Live canvas wide), a 2×2 grid from `md`, one column on phones. Each card is the stock shadcn `Card` (shadcn first), filling its grid cell inside a Magic UI `MagicCard` that draws the surface, the border and the cursor spotlight (ADR-0030; the `Card` is transparent and ring-less there). Inside: the animated illustration in `CardContent` on top, then `CardHeader` with an `h3` inside `CardTitle` (`text-lg`) and a `CardDescription` (`text-base`, landing body copy, D31). The heading resolves word by word (Aceternity `TextGenerateEffect`). Illustrations use vendored React Bits, Magic UI and Aceternity components (Motion-based, styling adapted to shadcn, each change marked `Coordify:`), with shadcn components inside them where they fit (the chat window, the AI assistant panel, the Versions sheets and the canvas nodes are `Card size="sm"`; badges are `Badge`; the AI and the two canvas teammates are shown with `Avatar`; teammates use the presence palette, § 3.4), D22 colors (`muted-foreground`, one `primary` accent, no glow or shadow), and are `aria-hidden` with nothing focusable inside. Tokens on `.features-*` in `(marketing)/styles.css`. `(marketing)/_components/features-section/` |
| How it works section *(Coordify)* | — | Landing only (ADR-0034, ADR-0035), `id="how-it-works"`. The journey J1–J4 on a vendored Aceternity `Timeline` (beam fills with the scroll, step numbers light up, each step's `h3` and copy pinned beside its screen). Each step is a real app screen built from stock shadcn components (Card, Button, Badge, Avatar with presence ring, Separator, InputGroup, Tabs line style): Members, Requirements chat, Diagram editor, Review. Floating panels use surface-raised + border-strong; diagram nodes show palette slot + icon + label. Played by `ScrollScene` (scroll beats, gentle tilt-in), `aria-hidden` and `inert`. Tokens on `.how-*` in `(marketing)/styles.css`. `(marketing)/_components/how-it-works-section/` |
| Workspace section *(Coordify)* | — | Landing only (ADR-0037), `id="workspace"`, after How it works. Real shadcn `Tabs` (line variant): Tasks, Chat and Insights, each with an icon, title and description (from `lg` a vertical list beside the window; below `lg` a row of titles over the description and window). The open tab plays its screen in one app window (`ScreenCard`, laid out like the app shell: top bar with project, team `AvatarGroup` and bell; a project sidebar from wide windows). Screens are built from stock shadcn parts: the task list (S14) with an AI suggestion accepted by a presence cursor, the chat (S15) with channels, a thread, an @mention and a diagram-link card, and the project Overview stats (S8) with `NumberTicker` tiles, a 7-day bar chart and members. The tour auto-advances every 9s along a `--primary` progress line, holds on hover over and focus in the tab list and off screen, stops when a tab is picked, and has a pause button (WCAG 2.2.2). The window is `aria-hidden`; the panel carries the description. Tokens on `.workspace-*` in `(marketing)/styles.css`. `(marketing)/_components/workspace-section/` |
| Pricing section *(Coordify)* | — | Landing only (ADR-0038), `id="pricing"`, after Workspace. A stock `Tabs` switch (Monthly, Yearly with a `secondary` "Save 20%" `Badge`) over one panel holding two plan cards (Free, Pro): `md:grid-cols-2`, `max-w-240`, one column on phones. Each card is built like a Features card (`FadeUp` `li` → `SpotlightSurface` → stock `Card`): `h3` name and `marketing-body` description in `CardHeader` (Pro adds a "Recommended" `Badge` in `CardAction`), a `text-4xl` price that counts to its new value (`NumberTicker`, plain under reduced motion) with its unit and a note line, a full-width CTA (Free `outline`, Pro `default`), a `Separator`, then the same comparison rows in both cards: `Check` in `text-primary` or `Minus` in `text-muted-foreground` with a muted label, an `sr-only` "Included" / "Not included" prefix, and an optional `text-caption` note for limits. The visual price is `aria-hidden`; a polite live region reads the whole price. Pro has a `--primary` `BorderBeam` over its border (off under reduced motion). `(marketing)/_components/pricing-section/` |
| Landing footer *(Coordify)* | — | Landing only (ADR-0039), `shared/components/footer/`, rendered by the `(marketing)` layout after `<main>`. Set apart from the last section by a flat `bg-muted/50` surface, not a border. Full width with `px-page`. A grid (2 columns, 4 from `lg`): the brand (`Logo` linked to the top, a muted `text-base` tagline, a ghost GitHub icon button) spans two; the Product and Account link columns sit in one `<nav aria-label="Footer">` (`text-caption font-medium` titles, `text-sm` muted links). Then a `border-t` bar: the copyright on the left, `ThemeToggle` and a ghost "Back to top" link on the right. Last, an `aria-hidden` outlined "Coordify" wordmark (`--border`, `font-semibold`) as wide as the content and cut by the page's bottom edge, with Aceternity `TextHoverEffect`: it draws in once when seen, then a `--primary` glow follows the cursor (static under reduced motion). Entrance: `FadeUp inView` steps 0–3 |
| Auth card *(Coordify)* | — | Auth pages (`app/auth/`, sign-in and sign-up). `layout.tsx`: two columns from `lg`. Left: a "Go back to home" ghost link top-left, then the `Logo variant="mark" size="lg"` and the page's card centered in the remaining height (`gap-group`). Right (desktop only): `AuthPanel` (`features/auth/components/layout/`), an inset `rounded-xl bg-muted` `aside` with the React Bits `Grainient` background (ADR-0031). Decorative only (`aria-hidden`). The card is the stock `Card`, **borderless** (owner, 2026-12-13): `ring-0`, no padding (`[--card-spacing:0px]`), `gap-group` between its parts, `sm:max-w-sm`. Centered `CardHeader` with the `h1` inside `CardTitle` at `text-2xl font-semibold tracking-tight`, no description. The form is one `FieldGroup`: social buttons (`outline`, full width, stacked on phones, two columns from `sm`), a `FieldSeparator` "or", the fields, a full-width primary submit. `CardFooter` (no border or fill) holds the switch link ("Already have an account? Sign in", `text-primary`). Entrance: `FadeUp` steps 0–3 (logo, heading, form, footer) |
| Password reset *(Coordify)* | — | Three steps (owner, 2026-12-13). `/auth/forget-password` holds steps 1 and 2 on one page, switched with React state (`ForgetPasswordFlow`): the email, then "Check your email" with the emailed 6-digit code (stock shadcn `InputOTP`, slots stretched to the form width, `autoComplete="one-time-code"`, focused on arrival, submits by itself when full), a Resend link with a 30s countdown and "Use a different email" (back to step 1, email kept). Each step's header and form fade in again on switch (`FadeUp` keyed by step). `/auth/reset-password` is step 3 (new password + confirmation, mismatch shown under the confirmation), guarded server-side by `canResetPassword()` (`features/auth/server/password-reset.ts`, a stub until the NestJS API exists). Sign-in links to step 1 with "Forgot password?" on the Password label's row (`labelLink` on the field config). Same borderless auth card and footer link as sign-in |
| Auth 404 *(Coordify)* | — | `/auth` and any unknown `/auth/*` URL (optional catch-all `app/auth/[[...slug]]/page.tsx` calls `notFound()` and sets the tab title) shows `app/auth/not-found.tsx` inside the auth layout: the same borderless auth card with the large logo mark, a `404` badge (`destructive`, mono), "Page not found", one sentence, and two actions in `.auth-button-pair` (Sign in, primary; Create an account, outline). Links styled with `buttonVariants()` go through `cn()` so the outline variant's border wins over the base `border-transparent` |
| Canvas panel *(Coordify)* | toolbar, properties, AI, comments | Floating, can be hidden, surface-raised + border-strong (D14, D15) |
| Diagram node *(Coordify)* | one per element type | Palette slot + icon + label. Selected state per § 9 |
| Connection status *(Coordify)* | connected, reconnecting, offline | Small indicator. Never blocks editing (A21) |

## 11. Loading, empty and error states

| Situation | Pattern (D16, D17, A21) |
|---|---|
| Page or list loading | Skeletons through `loading.tsx` or `<Suspense>` fallbacks |
| Action in progress | Spinner inside the button |
| AI response | Streaming text with a subtle typing indicator, and a Stop button |
| Empty collection | Illustration + one friendly sentence + one primary action |
| Error in a section | Inline message with a retry action, inside that section's error boundary |
| Mutation failed | Error toast. Field errors appear inline on the form |
| Real-time disconnected | Connection status indicator. Editing continues offline |

### Illustration style rules (D22, Proposed)

Illustrations are custom-made. Every illustration must:
- Be **line art**: a 1.5px stroke at a 160px display size, with round caps and joins.
- Use `currentColor` for strokes, so it follows the theme. The default color is `muted-foreground`.
- Use at most **one accent fill**: `primary` at 10–15% opacity.
- Have no gradients, shadows or textures, consistent with the flat rule.
- Be an inline SVG or React component. Display size is 160px in empty states and 96px in panels.
- Be decorative (`aria-hidden="true"`). The copy next to it carries the meaning.

## 12. Accessibility (R19)

- Target WCAG 2.1 AA: 4.5:1 contrast for text, 3:1 for large text, UI components and focus indicators.
- Every interaction works with a keyboard. Focus order follows the visual order, and focus is always visible.
- Use semantic HTML first (`button`, `nav`, `main`, headings in order). Base UI primitives provide the ARIA patterns.
- Color never carries meaning alone. Diagram types have icons, statuses have icons or labels, and collaborators have names.
- Live updates and incoming chat messages are announced through polite `aria-live` regions, not by moving focus.
- The canvas offers keyboard selection and movement of nodes, and a text alternative (a list of nodes and connections) for screen-reader users (Proposed).
- Storybook's a11y addon checks every component in both themes (A22).

## 13. Responsive rules (R3, R23, D20)

| Width | Behavior |
|---|---|
| ≥ 1024px (`lg`) | Full app, including the canvas editor and review view |
| 768–1023px | Full app except the canvas. The sidebar starts collapsed |
| < 768px | Single column. The sidebar becomes a sheet opened from the top bar. Canvas routes show the "use a desktop" notice |

The canvas gate is a shared `DesktopOnlyGate` component.
It renders the notice below 1024px and, where possible, offers useful alternatives: the project chat and the notifications.

## 14. Icons (D25, ADR-0021)

All icons come from **lucide** (T8). No other icon set is used.

### Defaults

| Property | Value | Why |
|---|---|---|
| Stroke width | **1.5**, set by `IconProvider` (`shared/providers/icon-provider.tsx`) | Light and precise. Matches the 1px borders and Geist's weight |
| Stroke scaling | **Constant** (`nonScalingStroke`) | Every icon has the same 1.5px line, at any size |
| Default size | **16px** (`md`), the `--icon-size` token in `globals.css` | Fits next to the 15px UI text. It sizes every icon without a `size-*` class. Inside shadcn components, their own per-variant sizes win (12/14/16px) |
| Color | `currentColor` | Icons inherit the text color of their context |

Never override the stroke width on a single icon. Change only the size, through classes.

### Size scale

| Token | Class | Size | Use |
|---|---|---|---|
| `xs` | `size-3` | 12px | Badges, tiny inline markers |
| `sm` | `size-3.5` | 14px | Small buttons, dense tables, next to `text-caption` |
| `md` | `size-4` | **16px (default)** | Buttons, inputs, menus, inline with 15px UI text |
| `lg` | `size-5` | 20px | Sidebar navigation, canvas toolbar, diagram node type icons |
| `xl` | `size-6` | 24px | Page headers, prominent actions |
| `2xl` | `size-10` | 40px | Empty-state fallback icon, before illustrations exist (D17) |

No other sizes. shadcn components already default nested icons to `size-4` with `[&_svg:not([class*='size-'])]:size-4`, which matches `md`.

### Rules
- **Color:** icons inherit `currentColor`. Secondary or decorative icons use `text-muted-foreground`. Status icons use their status token (e.g. `text-success`). Diagram node icons use their palette slot's `fg` token.
- **Alignment:** an icon next to text sits in a flex row with `items-center` and `gap-1.5` (`sm`/`md`) or `gap-2` (`lg`+).
- **Accessibility:** decorative icons stay hidden. lucide adds `aria-hidden="true"` when no label is given. **Icon-only buttons must have an accessible name** (`aria-label` or `sr-only` text), plus a tooltip for sighted users. An icon that carries meaning on its own gets an `aria-label`.
- **Meaning:** an icon never replaces a label for an unfamiliar action. Pair it with text or a tooltip.
- **Motion:** icon animations (rotations, swaps) use the duration tokens and respect reduced motion (§ 8).

## 15. shadcn compatibility layer (ADR-0022)

Stock shadcn components are added with the CLI and **used as they are**. They match the design system through two mechanisms.

**1. Tokens** (`src/shared/styles/globals.css`)

| shadcn ships | Handled by |
|---|---|
| `text-sm` as normal text | `text-sm` = 15px (§ 4.1) |
| `shadow-sm/md/lg` | Shadow utilities removed from the theme (`--shadow-*: initial`) |
| `bg-destructive/10 text-destructive` | Light `--destructive` is dark enough to pass AA on its own 10% tint |
| `bg-popover`, `bg-accent`, `border-input` … | Our token values |

**2. Override rules** (`src/shared/styles/shadcn-theme.css`)

These are `!important` rules inside `@layer base`. For important declarations, earlier layers win, so they beat the components' utility classes.

| shadcn ships | Override |
|---|---|
| `outline-none focus-visible:ring-3 ring-ring/50` | 2px `--ring` outline, 2px offset, no ring halo (§ 9). Menu items, options and popup containers are excluded |
| `aria-invalid:ring-3 ring-destructive/20` | Ring halo removed; the red border stays |
| `ring-1 ring-foreground/10` on floating surfaces (`*-content`, `*-popup`) | Ring colored `--border-strong` (D15) |
| `border-*` on sheet and drawer content | `--border-strong` |
| `ring-1 ring-foreground/10` on cards | Ring colored `--border` |
| `focus-visible:ring-3` on text fields; on `input-group`, focus and invalid halos plus the global outline landing on its inner input | Text fields (`input`, `textarea`, `input-group`) get a 2px `--ring` outline at offset −1px that covers the border; on input groups it goes around the whole group, never the inner input. No halo; the red border stays (ADR-0022 amendment, 2026-12-13) |
| `bg-black/10` on `*-overlay` | Black at 50% light / 60% dark (§ 6) |
| `data-[active=true]:ring-3` and `has-aria-invalid:ring-3` on `input-otp` slots and group | The active slot gets the text-field outline (2px `--ring`, offset −1px); no halos. The hidden real input never shows its own outline |

**Known behavior:** components with `transition-all` (like Button) fade the focus outline in over their transition time. With reduced motion, it appears instantly.

**When a new component doesn't fit:** first check whether a token can fix it. If not, add one documented rule to `shadcn-theme.css`. Never fork the component file.

## 16. Glass (D29, ADR-0023)

A frosted surface for elements that **float over content**, such as the sticky landing header. It adds translucency and blur, never a shadow (D11).

| Class | What it does |
|---|---|
| `bg-glass` | **Indigo-tinted frost:** `--background` mixed with `--glass-tint` (15%) of `--primary`, at `--glass-opacity` (70%), with `backdrop-filter: blur(--glass-blur 12px) saturate(140%)`. Under `prefers-reduced-transparency`, it becomes the same tint, solid |
| `border-glass-edge` | Faint indigo edge for glass surfaces: `--primary` at 30% (`--glass-edge`) |
| `text-on-glass` | Full-contrast `--foreground` text (muted colors can fail on a see-through surface). Links inside are underlined inline text in `--foreground` (underline at 40%, full on hover), and an icon inside a link is sized to the text (`1em`), so it needs no class |

Rules:
- Glass is only for surfaces over scrolling or decorative content. On a plain background it's just a tint, so use `bg-card` or `bg-surface-raised` there instead. One owner-approved exception: the landing hero's announcement pill (ADR-0023 amendment).
- Add edges separately, using the glass edge color: e.g. `border-b border-glass-edge`.
- Contrast (checked): `--foreground` on indigo glass passes everywhere (5.6–16.7:1, over white, black and bright content). `text-muted-foreground` **fails** in light mode (4.23:1 even over the page background), so never use it on glass.
- Text on glass always uses `text-on-glass`, never `text-muted-foreground`.
- Change the look with the `--glass-blur` and `--glass-opacity` tokens in `globals.css`, not per element.

## 17. Named classes for repeated styles (ADR-0032)

A combination of classes gets a name **only when it's used more than once**, at the scope where it repeats. One-off styles stay as utilities in the JSX.

| Repeats… | Lives in | Form |
|---|---|---|
| Inside one feature only | `features/<feature>/styles.css` | `.<feature>-name` with `@apply` (unlayered: wins over stock shadcn utilities) |
| In more than one feature | `globals.css`, "Shared patterns" block | `@utility name` (takes variants, works in `@apply`) |
| Once | The JSX | Utilities |

Shared patterns today:

| Class | Equals | Used by |
|---|---|---|
| `type-title` | `text-2xl font-semibold tracking-tight text-balance` | Landing section headings (`section-heading.tsx`), auth page titles (`.auth-card-title`) |

Rules:
- Each named class says where it's used. It goes back inline when it drops to one use, and moves to `globals.css` when a second feature needs it.
- On a stock shadcn component, don't pass a shared pattern that sets a property the component already sets (e.g. `type-title` on `CardTitle`): wrap it in a feature class.
- Third-party components (vendored React Bits, Magic UI, Aceternity) keep their own styling: they're not restyled to match the system.
