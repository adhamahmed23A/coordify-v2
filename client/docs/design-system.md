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
| Type | Geist and Geist Mono, 15px base (D8, D9) |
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
| `--card` / `--card-foreground` | `1 0 0` / = foreground | `0.18 0.005 50` / = foreground | Cards, panels, sidebar surface |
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
| `text-base` | **15 / 22** | Same as `text-sm`. Body copy, and inputs (`text-base md:text-sm` stays 15px) |
| `text-lg` | 17 / 24 | Section headings (h4), emphasized text |
| `text-xl` | 20 / 28 | h3 |
| `text-2xl` | 24 / 32 | h2 |
| `text-3xl` | 30 / 36 | h1, page titles |

Sizes of 20px and up use `tracking-tight` (−0.01em). The scale is defined in `src/shared/styles/globals.css` (`@theme`).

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
- Depth comes in three steps: `background` → `card` → `surface-raised`, each with the matching border (`border`, then `border-strong` for floating elements).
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
| `--duration-fast` | 120ms | Hover, press, small color changes |
| `--duration-base` | 180ms | Overlays opening and closing (menus, dialogs, popovers) |
| `--duration-slow` | 240ms | Panels sliding, sidebar collapse |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | Default easing for all of the above |
| Live-change highlight | 600ms fade | A teammate's change briefly tints the changed item with the primary color at low opacity, then fades out |

Rules:
- Animate opacity and transforms only. Never animate layout properties such as width, height or top.
- Under `prefers-reduced-motion: reduce`, nothing moves. Transitions become opacity-only, or instant.
- Live updates never steal focus or move the content the user is reading.
- `tw-animate-css`, which is already installed, provides enter and exit utilities for overlays.

## 9. Focus and interaction states (D19)

**Focus:** every focusable element shows `outline: 2px solid var(--ring); outline-offset: 2px;` on `:focus-visible`.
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
Primitives live in `src/shared/ui/`.

| Component | Variants / sizes | Notes |
|---|---|---|
| Button | `default` (primary), `outline`, `secondary`, `ghost`, `destructive`, `link`; sizes `xs`, `sm`, `default`, `lg`, `icon*` | Already in the repo. Only one `default` (primary) button per view region. Stock shadcn version, styled through tokens and the compatibility layer |
| Input, Textarea | default, invalid | Uses the `input` border, `border-strong` on hover, and the focus outline |
| Select, Combobox, Dropdown menu | — | Popover surface = surface-raised + border-strong |
| Dialog, Alert dialog, Sheet | — | Focus is trapped and returned on close. Destructive confirmations use Alert dialog |
| Tooltip | — | Only for non-essential hints, never the only place information lives. Opens on keyboard focus |
| Tabs | line style (Proposed) | Keyboard: arrow keys move between tabs |
| Card | — | `card` surface with a `border`. No shadow |
| Table | default, dense | Dense tables use `text-caption` |
| Badge | neutral, primary, success, warning, destructive, info | Uses the subtle status pairs |
| Avatar + presence ring | — | The ring color comes from the presence palette |
| Toast | success, error, info | Bottom-right (D21). Errors stay until dismissed. The library is open item O6 |
| Skeleton | — | Matches the final layout's shapes (D16) |
| Spinner | sm, md | For actions only (D16) |
| Empty state | with illustration, icon fallback | See § 11 |
| Sidebar | expanded, collapsed | 240 / 48px. The collapsed state shows icons with tooltips |
| Logo *(Coordify)* | `full` (tile + wordmark), `mark` (tile only, name as `sr-only` text) | 28px `bg-primary` tile, `rounded-lg`, 16px icon in `primary-foreground`, `gap-inline`, wordmark `text-lg` semibold. The tile is decorative (`aria-hidden`); the name is always readable. `shared/icons/logo.tsx`. Favicon: `app/icon.svg`, the same tile in fixed `#5c59d9` with a white icon |
| Landing navbar *(Coordify)* | — | One `h-navbar` bar for every width (`shared/components/header/desktop-nav.tsx`). The navbar is **not** glass: it is a solid `bg-background` bar with a `border-b` edge, so the sticky header hides the content scrolling under it. Only the banner above it is glass (D29). The logo is always visible. Links and actions are `hidden lg:flex`; the links are ghost buttons (`buttonVariants({ variant: "ghost" })`) spaced `gap-inline`. Below `lg` (1024px), a hamburger (`lg:hidden`) opens a **top Sheet** (`mobile-nav.tsx`) with the logo, the links as 44px tap targets, a theme row and full-width CTAs. The Sheet is controlled, so links stay real links and close it on tap |
| Promo banner *(Coordify)* | — | Landing header only (D26). Glass surface (D29) with a `border-glass-edge` bottom edge, `text-caption text-on-glass`, one sentence with an inline underlined link and a ↗ icon (only the message truncates on narrow screens), × dismiss that hides it until the next page load (not remembered). `shared/components/header/banner.tsx` |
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
| `bg-black/10` on `*-overlay` | Black at 50% light / 60% dark (§ 6) |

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
- Glass is only for surfaces over scrolling or decorative content. On a plain background it's just a tint, so use `bg-card` or `bg-surface-raised` there instead.
- Add edges separately, using the glass edge color: e.g. `border-b border-glass-edge`.
- Contrast (checked): `--foreground` on indigo glass passes everywhere (5.6–16.7:1, over white, black and bright content). `text-muted-foreground` **fails** in light mode (4.23:1 even over the page background), so never use it on glass.
- Text on glass always uses `text-on-glass`, never `text-muted-foreground`.
- Change the look with the `--glass-blur` and `--glass-opacity` tokens in `globals.css`, not per element.
