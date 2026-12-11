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
| [0017](0017-shadcn-base-ui-foundation.md) | Keep shadcn (base-nova) on Base UI | T8 | Accepted 2026-12-11 |
| [0018](0018-color-tokens-warm-gray-indigo-flat.md) | Warm gray + indigo, near-black dark, flat, shadcn token names | D4–D6, D11, D15, D23 | Accepted 2026-12-11 |
| [0019](0019-type-scale-15px.md) | 15px base by redefining the Tailwind type scale | D9, D24 | Superseded by ADR-0022 |
| [0020](0020-canvas-desktop-only.md) | Canvas editor and review are desktop-only (≥1024px) | R23, R25, D20 | Accepted 2026-12-11 |
| [0021](0021-icon-system-lucide-defaults.md) | lucide icons with a constant 1.5px stroke, 16px default, fixed size scale | D25 | Accepted 2026-12-11 |
| [0022](0022-shadcn-compatibility-layer.md) | shadcn compatibility layer: stock components used unedited | D24 rev., D11, D15, D19 | Accepted 2026-12-11 |
| [0023](0023-glass-surfaces.md) | Glass surfaces (`bg-glass`, `text-on-glass`) for floating headers | D29 | Accepted 2026-12-11 |
