# Folder Structure

> Approved in Gate 4 (A17–A20, ADR-0004). Directories are created when they are first needed, not all up front.

## Tree

```
client/
├─ src/
│  ├─ app/                      Routing only (Next.js App Router)
│  │  ├─ (marketing)/  (auth)/  (workspace)/  (canvas)/
│  │  ├─ layout.tsx  global-error.tsx  not-found.tsx
│  ├─ features/                 One folder per product feature
│  │  ├─ auth/
│  │  ├─ projects/
│  │  ├─ requirements/
│  │  ├─ diagrams/
│  │  ├─ reviews/
│  │  ├─ comments/
│  │  ├─ chat/
│  │  ├─ notifications/
│  │  ├─ presence/
│  │  ├─ navigation/
│  │  ├─ tasks/
│  │  ├─ insights/
│  │  ├─ files/
│  │  └─ account/
│  ├─ shared/                   Generic code that knows nothing about Coordify's features
│  │  ├─ ui/                    shadcn primitives
│  │  ├─ components/            Generic composites
│  │  ├─ api/                   API clients, generated types, errors, QueryClient
│  │  ├─ realtime/              Socket.IO + Yjs infrastructure
│  │  ├─ providers/             App-wide providers
│  │  ├─ hooks/                 Generic hooks
│  │  ├─ lib/                   Utilities, logger
│  │  ├─ config/                Env, constants, route helpers
│  │  └─ styles/globals.css     Design tokens (A18)
│  └─ proxy.ts                  Next 16 Proxy: optimistic auth redirect
├─ tests/e2e/                   Playwright specs
├─ .storybook/                  Storybook config
├─ docs/                        This documentation
├─ public/                      Static assets
└─ components.json, next.config.ts, tsconfig.json, eslint.config.mjs, package.json
```

## Import rules (A19)

```
app  ──►  features  ──►  shared
            │  ▲
            └──┘  only through another feature's index.ts
```

| From \ To | `app` | `features/x` (same feature) | `features/y` (other feature) | `shared` |
|---|---|---|---|---|
| `app` | ✅ | ✅ through `index.ts` | ✅ through `index.ts` | ✅ |
| `features/x` | ❌ | ✅ (relative imports) | ✅ **only** `@/features/y` (its `index.ts`) | ✅ |
| `shared` | ❌ | ❌ | ❌ | ✅ |

ESLint enforces these rules, and a violation fails lint and CI. The mechanism is chosen at implementation (open item O7).
If two features need the same thing, either one exports it from its `index.ts`, or it is generic enough to move into `shared/`.

## `src/app/`: routing

**Responsibility:** URLs, layouts, and the Next.js special files (`page`, `layout`, `loading`, `error`, `not-found`).

**Belongs here:**
- Route groups and route folders, as in [architecture.md § 4](architecture.md#4-routing-architecture-a13-adr-0012)
- Thin `page.tsx` files that read params, prefetch data, wrap content in `HydrationBoundary`/`Suspense`, and render feature components
- Layout chrome assembled from feature and shared components
- Private helper folders (`_components/`) only for route-specific glue that nothing else uses
- In a route group, `_components/` holds components only. Its constants and hooks sit beside it in `constants/` and `hooks/` (no underscore; Next.js doesn't route a folder without a `page.tsx`). Constant files are narrow and named after the area first, `<area>-<topic>-constants.ts`, and their constants start with the area: `(marketing)/constants/marketing-team-constants.ts` exports `MARKETING_TEAM` (ADR-0034)
- One `styles.css` per route group, imported by its layout, for styles only that group uses. It starts with `@reference` to `globals.css` (ADR-0024)

**Must NOT belong here:**
- Business logic, data transformation, query definitions or Zustand stores
- Reusable components, which belong in `features/` or `shared/`
- `globals.css`, which moves to `shared/styles/` (A18)

**Interactions:** imports from `features/*` (through their `index.ts`) and from `shared/`. Nothing imports from `app/`.

## `src/features/<feature>/`: product features

**Responsibility:** everything one product capability needs: UI, data access, state and validation.

### Feature anatomy

```
features/projects/
├─ components/        UI for this feature (project-card.tsx, create-project-dialog.tsx)
├─ hooks/             Feature hooks (use-project-role.ts)
├─ api/               Query keys, query options, mutation hooks (project-queries.ts, use-create-project.ts)
├─ stores/            Zustand stores, only if needed (projects-ui-store.ts)
├─ schemas/           Zod schemas for forms and runtime checks (create-project-schema.ts)
├─ server/            Server-only helpers (import "server-only"), e.g. prefetch functions
├─ types.ts           Feature-specific types
└─ index.ts           PUBLIC API: the only file other features and app/ may import
```

Only create the subfolders the feature actually uses. A small feature might have only `components/`, `api/` and `index.ts`.
Tests and stories sit next to the file they cover: `project-card.test.tsx`, `project-card.stories.tsx`.

**`index.ts` rules:** export only what other code needs, such as components used by pages, hooks used by other features, and query options used for prefetching. Everything else stays private.

### Feature responsibilities

| Feature | Owns | Does NOT own |
|---|---|---|
| `auth` | Sign-in/up forms, `getCurrentUser` (server), `useCurrentUser`, sign-out | Project roles (→ `projects`) |
| `projects` | Project list, create, overview, members and invites, **per-project role** and role gate helpers, project settings | Diagrams, chat |
| `requirements` | AI requirements chat (`useChat`), read-only transcript view | The engineer AI panel (→ `diagrams`) |
| `diagrams` | Diagram list, **canvas editor** (React Flow nodes and edges, Yjs binding, toolbar, floating panels, `canvas-ui` store), engineer AI panel, submit-for-review action | Cursor and avatar rendering (→ `presence`), comment threads (→ `comments`) |
| `reviews` | Versions list, version history, review view (read-only snapshot), approve and send-back actions | Comment threads (→ `comments`) |
| `comments` | Comment threads pinned to diagram elements, composer, resolve | Where they are shown (used by `reviews` and `diagrams`) |
| `chat` | Project chat UI: channels, threads, direct messages (R28), message list, composer, live updates | Notifications |
| `notifications` | Inbox, bell with unread count, live notification updates | Email (backend) |
| `presence` | Avatars, live cursors and selection outlines from Yjs awareness, presence color assignment | The Yjs connection itself (→ `shared/realtime`) |
| `navigation` | The app shell (ADR-0036): sidebar (global items, project list, project sub-menu by role), top bar (breadcrumb, Share, + New, avatar menu), ⌘K command menu | The bell (→ `notifications`), presence avatars (→ `presence`) |
| `tasks` | Project task list and board, task sheet and dialog, AI task suggestions UI, My tasks (R27) | Where "Create task" is offered (other features import its dialog) |
| `insights` | Stat tiles, charts, activity feed, Home and Insights screens, project overview stats (R29) | The member list and invites (→ `projects`) |
| `files` | Project files list, upload, preview | Attaching files inside chats (→ `chat`, `requirements`) |
| `account` | Account settings, theme preference UI | Auth flows (→ `auth`) |

The canvas code is the largest. Inside `diagrams/`, it may have its own subfolder: `features/diagrams/canvas/{nodes, edges, panels, yjs-binding.ts, …}`.

## `src/shared/`: generic building blocks

`shared/` code **must not know about Coordify's features**. If something mentions projects, diagrams or reviews, it belongs in a feature.

| Folder | Responsibility | Belongs | Must NOT belong |
|---|---|---|---|
| `ui/` | shadcn primitives built on Base UI | `button.tsx`, `dialog.tsx`, `input.tsx` … as generated by shadcn and adapted to the tokens | Product components, data fetching |
| `components/` | Generic composites built from `ui/` | `empty-state.tsx`, `page-header.tsx`, `desktop-only-gate.tsx`, `connection-status.tsx`, `logo.tsx`, `animations/fade-up.tsx` (Motion wrappers, ADR-0026), `animations/logo-loop.tsx`, `animations/silk.tsx` (vendored React Bits, ADR-0027, ADR-0028), `animations/spotlight-surface.tsx` (the cursor-spotlight surface, ADR-0030), `line-art.tsx` (the D22 line-art svg) | Anything that knows a product entity |
| `api/` | HTTP plumbing | `generated/schema.d.ts`, `types.ts`, `server-client.ts` (server-only), `browser-client.ts`, `errors.ts` (`ApiError`), `query-client.ts`, `unwrap.ts` | Feature query keys and options (→ `features/*/api`) |
| `realtime/` | Connection infrastructure | `socket.ts`, `realtime-provider.tsx`, `use-socket-event.ts`, `events.ts`, `create-yjs-provider.ts` | Feature event handlers that update caches (→ features) |
| `providers/` | App-wide providers | `app-providers.tsx` (theme, Query, nuqs), `query-provider.tsx`, `theme-provider.tsx`, `motion-provider.tsx` (ADR-0026) | Feature-specific contexts |
| `hooks/` | Generic React hooks | `use-media-query.ts`, `use-in-view.ts` (ADR-0029), `use-prefers-reduced-motion.ts`, `use-on-screen-motion.ts` (runs a decorative effect only on screen and without reduced motion, ADR-0030), `use-debounced-value.ts` | Hooks that call the API or know features |
| `lib/` | Pure utilities | `utils.ts` (`cn`), `format-date.ts`, `logger.ts` (Sentry entry point), `motion.ts` (Motion tokens, ADR-0026) | React components, API calls |
| `config/` | Configuration | `env.ts` (Zod-validated env), `routes.ts` (typed route builders), `constants.ts` | Secrets, which belong in env files |
| `styles/` | Global CSS | `globals.css`: Tailwind imports, `@theme`, light/dark tokens, base layer. Its "Shared patterns" block holds class combinations repeated across features (ADR-0032) | Component-specific CSS, styles used by one route group only (→ the group's `styles.css`, ADR-0024), styles of one feature (→ `features/<feature>/styles.css`, ADR-0032) |

**Interactions:** `shared/` imports only from `shared/` and external packages. `features/` and `app/` import from it.

## Other top-level paths

| Path | Responsibility | Notes |
|---|---|---|
| `src/proxy.ts` | Optimistic redirect when the session cookie is missing | No data fetching, no authorization logic (Next 16 guidance). Its matcher excludes static files and the public routes |
| `tests/e2e/` | Playwright specs for J1–J4, including multi-user tests | Unit tests are **not** here; they're colocated |
| `.storybook/` | Storybook configuration, theme switcher decorator, a11y addon | Stories are colocated next to their components |
| `docs/` | Architecture, design system, guidelines, ADRs | Updated together with any decision change |
| `public/` | Static files: favicon, OG image, illustration SVGs if served statically | — |

## Naming (A20)

- **All file and folder names are kebab-case:** `create-project-dialog.tsx`, `use-project-role.ts`, `canvas-ui-store.ts`.
- **Suffixes show the role of the file:** `*-queries.ts`, `use-*.ts`, `*-store.ts`, `*-schema.ts`, `*.test.tsx`, `*.stories.tsx`.
- **Next.js special files keep their required names:** `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `proxy.ts`.
