# Architecture Decision Records

Each significant decision gets one file: `NNNN-short-title.md`, written from [template.md](template.md).
Accepted ADRs are never edited in substance. To change a decision, write a new ADR that supersedes the old one (see [../README.md](../README.md#changing-a-decision)).

| ADR | Decision | Ids | Status |
|---|---|---|---|
| [0001](0001-hybrid-data-flow.md) | Hybrid data flow: RSC initial data + client cache + client-only canvas | A1 | Accepted 2026-12-11 |
| [0002](0002-same-site-session-cookies.md) | Same-site subdomains with a parent-domain Better Auth cookie | A2, T4 | Accepted 2026-12-11 |
| [0003](0003-rest-openapi-openapi-fetch.md) | REST + OpenAPI, with openapi-typescript + openapi-fetch | A3, A9 | Accepted 2026-12-11 |
| [0004](0004-feature-folders-and-boundaries.md) | Feature folders + shared, ESLint-enforced boundaries, kebab-case | A4, A17–A20 | Accepted 2026-12-11 |
| [0005](0005-react-flow-canvas.md) | React Flow as the canvas engine | A5 | Accepted 2026-12-11 |
| [0006](0006-yjs-co-editing-presence.md) | Yjs for co-editing and presence, self-hosted | A6, T3 | Accepted 2026-12-11 |
| [0007](0007-socketio-live-channel.md) | Socket.IO for chat, notifications and live updates | A7 | Accepted 2026-12-11 |
| [0008](0008-tanstack-query-server-state.md) | TanStack Query for server state | A8 | Accepted 2026-12-11 |
| [0009](0009-zustand-and-nuqs.md) | Zustand for client UI state, nuqs for URL state | A10, A14 | Accepted 2026-12-11 |
| [0010](0010-rhf-zod-forms.md) | React Hook Form + Zod | A11 | Accepted 2026-12-11 |
| [0011](0011-ai-sdk-ui-streaming.md) | AI in NestJS, consumed with Vercel AI SDK UI | A12, T9 | Accepted 2026-12-11 |
| [0012](0012-routing-and-route-protection.md) | Route groups and the four-layer protection chain | A13 | Accepted 2026-12-11 |
| [0013](0013-theming-next-themes-dark-default.md) | next-themes, dark by default | A15, D3 | Accepted 2026-12-11 |
| [0014](0014-sentry-monitoring.md) | Sentry for error monitoring | A16 | Accepted 2026-12-11 |
| [0015](0015-error-handling-model.md) | One ApiError model and layered boundaries | A21 | Accepted 2026-12-11 |
| [0016](0016-testing-strategy.md) | Vitest + RTL, Playwright, Storybook with a11y addon | A22, T10 | Accepted 2026-12-11 |
| [0017](0017-shadcn-base-ui-foundation.md) | Keep shadcn (base-nova) on Base UI. Amended 2026-12-12: shadcn components come first | T8 | Accepted 2026-12-11 |
| [0018](0018-color-tokens-warm-gray-indigo-flat.md) | Warm gray + indigo, near-black dark, flat, shadcn token names | D4–D6, D11, D15, D23 | Accepted 2026-12-11 |
| [0019](0019-type-scale-15px.md) | 15px base by redefining the Tailwind type scale | D9, D24 | Superseded by ADR-0022 |
| [0020](0020-canvas-desktop-only.md) | Canvas editor and review are desktop-only (≥1024px) | R23, R25, D20 | Accepted 2026-12-11 |
| [0021](0021-icon-system-lucide-defaults.md) | lucide icons with a constant 1.5px stroke, 16px default, fixed size scale | D25 | Accepted 2026-12-11 |
| [0022](0022-shadcn-compatibility-layer.md) | shadcn compatibility layer: stock components used unedited | D24 rev., D11, D15, D19 | Accepted 2026-12-11 |
| [0023](0023-glass-surfaces.md) | Glass surfaces (`bg-glass`, `text-on-glass`) for floating headers | D29 | Accepted 2026-12-11 |
| [0024](0024-route-group-stylesheets.md) | One `styles.css` per route group for its own styles, via `@reference` | A24 | Accepted 2026-12-11 |
| [0025](0025-body-text-16px.md) | `text-base` is 16px body copy; `text-sm` stays the 15px UI size | D31 | Accepted 2026-12-11 |
| [0026](0026-motion-landing-animations.md) | `motion` for entrance animations, project-wide, through wrappers in `shared/components/animations/` | A25 | Accepted 2026-12-11 |
| [0027](0027-logo-marquee-react-bits-react-icons.md) | Logo marquee: React Bits `LogoLoop` vendored unchanged, brand icons from `react-icons` | A26 | Accepted 2026-12-12 |
| [0028](0028-silk-hero-background.md) | React Bits `Silk` shader behind the landing hero, faint and fading, tuned by CSS tokens | A27 | Accepted 2026-12-12 |
| [0029](0029-features-section-react-bits.md) | Landing Features cards: React Bits illustrations, styling adapted to shadcn, two-row bento. Dependency limit amended by ADR-0030 | A28 | Accepted 2026-12-12 |
| [0030](0030-landing-animation-libraries.md) | Aceternity UI, Magic UI and React Bits for landing animations: vendored, restyled to tokens, Motion-only first | A29 | Accepted 2026-12-12 |
| [0031](0031-auth-grainient-panel.md) | React Bits `Grainient` in the auth pages' visual panel, indigo ramp tuned by CSS tokens, glass overlay card | A30 | Accepted 2026-12-13 |
| [0032](0032-named-pattern-classes.md) | Name a class combination only when it repeats: in the feature's `styles.css` if it repeats inside one feature, in `globals.css` if across features; third-party components not restyled | A31 | Accepted 2026-12-13 |
| [0033](0033-overlay-page-scrollbar.md) | OverlayScrollbars for the page scrollbar: overlay thumb, no gutter, shown while scrolling; inner containers keep thin native scrollbars | A32 | Accepted 2026-12-13 |
| [0034](0034-how-it-works-timeline.md) | Landing How it works: Aceternity `Timeline` (scroll beam, lit step numbers) with four scripted illustrations of the journey (J1–J4); shared landing helpers moved to `(marketing)/_components/` | A33 | Accepted 2026-12-14 |
| [0035](0035-how-it-works-scroll-scenes.md) | How it works steps as real app screens (shadcn components) played by scroll beats: `ScrollScene`, gentle 1:1 tilt-in, no pin or spring; replaces ADR-0034's illustrations | A34 | Accepted 2026-12-14 |
| [0036](0036-app-shell-and-workspace-pages.md) | App shell: sidebar for navigation (global pages, expandable projects with a pipeline-ordered sub-menu), top bar for page actions; adds Home, My tasks, My reviews, Insights, project Tasks, Versions, Files and the member panel | A35, R27–R29 | Accepted 2026-12-14 |
| [0037](0037-workspace-section-tabbed-tour.md) | Landing Workspace section replaces the planned `#collaboration`: real shadcn Tabs (Tasks, Chat, Insights) touring one app window, auto-advancing every 9s with a progress line, pausable (WCAG 2.2.2); Magic UI `NumberTicker`; `.how-press`/`.how-reveal` become `.marketing-*` | A36, R27–R29 | Accepted 2026-12-14 |
| [0038](0038-pricing-section.md) | Landing Pricing section: Free and Pro side by side with a Monthly / Yearly switch (stock `Tabs`, `NumberTicker` prices), the same comparison rows in both cards (check / dash, limits as notes), Features card treatment, `BorderBeam` on Pro | A37 | Accepted 2026-12-14 |
| [0039](0039-landing-footer.md) | Landing footer in `shared/components/footer/` on a `bg-muted/50` surface (no border): brand, Product and Account link columns, a copyright bar with the theme toggle and Back to top, and an outlined "Coordify" wordmark cut by the page edge (Aceternity `TextHoverEffect`: draws in, `--primary` glow under the cursor) | A38 | Accepted 2026-12-14 |
