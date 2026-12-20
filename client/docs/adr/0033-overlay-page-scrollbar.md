# ADR-0033: OverlayScrollbars for the page scrollbar

- **Status:** Accepted
- **Date:** 2026-12-13
- **Decision ids:** A32

## Context
The owner wanted a darker scrollbar that disappears when it isn't in use, with no visible box left behind. Native scrollbars can be colored (`scrollbar-color`) and thinned (`scrollbar-width: thin`). But on Windows, classic scrollbars always reserve a gutter (about 8–11px) that full-bleed surfaces stop short of: the glass banner's tint and the auth gradient panel. CSS can't make a native scrollbar overlay the content.

## Problem
How do we get a scrollbar that floats over the content, shows only while scrolling, and matches the theme?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| Native, thin, transparent when idle (a small script toggling `data-scrolling`) | No dependency | The gutter stays; a box is still visible |
| `scrollbar-width: none` | No gutter, no dependency | No scrollbar at all, ever |
| **OverlayScrollbars** (MIT, no dependencies) | Overlay thumb, no gutter, built-in auto-hide, themable with CSS variables; supports `<body>` while keeping native scrolling | A new dependency and a small client component |

## Decision
- Add `overlayscrollbars` (core only; the React wrapper isn't needed).
- `shared/components/page-scrollbars.tsx` (`PageScrollbars`, in the root layout) initializes it on `<body>` in an effect and destroys it on unmount, with `autoHide: "scroll"`, `autoHideDelay: 1000` and `clickScroll: true`.
- `<html>` and `<body>` carry `data-overlayscrollbars-initialize`, so the native scrollbar is hidden before initialization (no flicker).
- The library's base CSS is imported in the root layout before `globals.css`. The look is the `os-theme-coordify` block in `globals.css`: a 10px pill thumb in `--scrollbar-thumb`, stepping up on hover and while dragged, with no track fill.
- Inner scroll containers keep native scrollbars: thin (`scrollbar-width: thin` on `*`) and in `--scrollbar-thumb` (`scrollbar-color` inherited from `html`). `color-scheme` follows the theme, so built-in browser controls do too.

## Reasoning
It's the only option that removes the gutter and still shows a scrollbar. On `<body>`, the library keeps `<html>` as the native scroll container, so `window.scrollTo`, anchor links with `scroll-behavior: smooth`, sticky headers and Next's scroll restoration keep working (verified in a browser).

## Trade-offs and consequences
- **Dependency:** `overlayscrollbars` ~2.17 (MIT).
- The thumb only appears while scrolling, so it's hard to grab with the mouse while idle. The wheel, trackpad, keyboard and touch are unaffected, and clicking the track pages toward the click.
- The library puts the page scrollbar at `z-index: 99999` (fixed, on `<body>`), above the z-index scale in design-system § 5. It only shows while the page scrolls, and Base UI's scroll lock (`overflow: hidden` on `<html>`, verified with the mobile nav Sheet) stops page scrolling while overlays are open.
- Replaces the short-lived `ScrollbarActivity` component (native thumb toggled by `data-scrolling`), which is removed.
- Under reduced motion, the auto-hide fade becomes instant (the global transition rule).
