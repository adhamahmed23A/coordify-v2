# Frontend Architecture

> Gate 4, approved 2026-12-11. The reasoning and rejected alternatives for each decision are in the linked ADRs.
> Code snippets are illustrative. Check the installed library versions' docs when implementing. For Next.js, read `node_modules/next/dist/docs/` (see AGENTS.md).

## 1. Overview

Coordify's frontend is a **Next.js 16 App Router** application (`client/`).
It talks to a separate **NestJS** backend (`server/`, built separately), which owns the data, authentication (Better Auth), AI and real-time services.

```
                         ┌──────────────────────── NestJS (api.<domain>) ────────────────────────┐
                         │  REST + OpenAPI   Better Auth   Socket.IO gateway   Yjs server   AI     │
                         └──────▲──────────────────▲─────────────▲─────────────────▲────────▲─────┘
                                │ cookie forwarded │             │                 │        │ stream
                                │ (RSC reads)      │ REST        │ WS              │ WS     │ (HTTP)
┌─────────── Next.js server (app.<domain>) ───┐    │             │                 │        │
│ proxy.ts (optimistic redirect)              │    │             │                 │        │
│ Server Components: initial page data ───────┘    │             │                 │        │
└─────────────────────▲───────────────────────┘    │             │                 │        │
                      │ HTML + RSC payload          │             │                 │        │
┌─────────────────────┴────────── Browser ─────────┴─────────────┴─────────────────┴────────┴────┐
│ TanStack Query cache ◄── socket events          Socket.IO client      Yjs doc + awareness       │
│ Zustand (UI state)   nuqs (URL state)            (chat, notifs, live)  (canvas co-editing)       │
│ React Flow canvas ◄──────────────────────────────────────────────────── bound to Yjs            │
│ AI SDK UI hooks ───────────────────────────────────────────────────────────────── streaming ───┘
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

## 2. Technical constraints (Gate 2)

| Id | Constraint |
|---|---|
| T1 | A separate backend lives in this repo at `coordify/server`, built by the project owner |
| T2 | The backend is Node.js + NestJS (TypeScript) |
| T3 | Real-time infrastructure is **self-hosted**. No managed real-time services |
| T4 | Auth is **Better Auth running inside NestJS** |
| T5 | The deployment target is undecided, so everything must work on Vercel or in self-hosted Docker (open item O3) |
| T6 | `client/` and `server/` are independent packages with no monorepo workspace |
| T7 | Frontend testing covers unit/component, end-to-end and a component workshop. T10 makes this concrete |
| T8 | The UI foundation is shadcn (`base-nova`) on Base UI + Tailwind 4 + lucide |
| T9 | AI runs in NestJS. Provider keys never reach the frontend |
| T10 | Testing uses Vitest + React Testing Library, Playwright and Storybook |
| T11 | Repo issues I1–I4 are fixed at the start of implementation |
| T12 | The baseline is Next 16.5, React 19.3, strict TypeScript, Tailwind 4 and npm |

## 3. Architectural principles

1. **The server is the authority.** NestJS enforces authentication and authorization on every request. Frontend checks only shape the UX (A13).
2. **Each kind of state has one home.** Server data lives in TanStack Query, diagram content in Yjs, UI state in Zustand, and shareable state in the URL (§ 7).
3. **Use the server where it helps.** Server Components render the first view. Interactive and live parts run in the browser (A1).
4. **Types come from the contract.** API types are generated from NestJS's OpenAPI spec and never written by hand (A3, A9).
5. **Features are isolated.** Imports flow one way (`app → features → shared`), and features talk to each other only through their public `index.ts` (A19).
6. **Show depth.** When options tie, prefer the one that demonstrates sound architecture, because portfolio wins (R7).

## 4. Routing architecture (A13, ADR-0012)

```
src/app/
├─ layout.tsx                      root: fonts, tokens, providers, <html suppressHydrationWarning>
├─ global-error.tsx
├─ not-found.tsx
├─ (marketing)/
│  └─ page.tsx                     /                                public landing (R18)
├─ (auth)/
│  ├─ layout.tsx                   centered card layout; redirects signed-in users to /home
│  ├─ sign-in/page.tsx             /sign-in
│  ├─ sign-up/page.tsx             /sign-up
│  └─ invite/[token]/page.tsx      /invite/:token                   accept invite (J1)
├─ (workspace)/
│  ├─ layout.tsx                   session check + app shell: sidebar and top bar (D13, ADR-0036)
│  ├─ error.tsx · loading.tsx
│  ├─ home/page.tsx                /home            S1 dashboard, default after sign-in
│  ├─ my-tasks/page.tsx            /my-tasks         S2 my tasks across projects (R27)
│  ├─ my-reviews/page.tsx          /my-reviews       S3 reviews waiting on me
│  ├─ insights/page.tsx            /insights         S4 my statistics (R29)
│  ├─ projects/
│  │  ├─ page.tsx                  /projects         S6
│  │  └─ [projectId]/
│  │     ├─ layout.tsx             loads project + my role; project role gate
│  │     ├─ page.tsx               S8 overview + S9 member panel (?member=)   (R29)
│  │     ├─ requirements/page.tsx  S10 AI requirements chat     Requirements role writes (J2)
│  │     ├─ diagrams/page.tsx      S11 diagram list             Engineer role
│  │     ├─ reviews/page.tsx       S12 versions in review + status
│  │     ├─ versions/page.tsx      S13 version history
│  │     ├─ tasks/page.tsx         S14 project tasks            (R27)
│  │     ├─ chat/page.tsx          S15 channels, threads, DMs   (R28)
│  │     ├─ files/page.tsx         S16 project files
│  │     └─ settings/page.tsx      S17 members & roles          Owner/Admin
│  ├─ notifications/page.tsx       /notifications    S5 inbox
│  └─ settings/page.tsx            /settings         S7 account
└─ (canvas)/
   ├─ layout.tsx                   session check, full-bleed, DesktopOnlyGate (≥1024px)
   ├─ error.tsx
   └─ projects/[projectId]/
      ├─ layout.tsx                project role gate (shared helper with the workspace one)
      ├─ diagrams/[diagramId]/page.tsx   S18 live editor (J3)
      └─ reviews/[versionId]/page.tsx    S19 read-only snapshot + comments + approve (J4)
```

Route groups in parentheses don't appear in URLs. They exist only to give each area its own layout.
Screen ids (S1–S19) and each screen's layout are in [app-layout.md](app-layout.md).

### Protection chain

| Layer | Where | What it does | Trust level |
|---|---|---|---|
| 1 | `src/proxy.ts` | If the session cookie is **missing**, redirect to `/sign-in?next=…`. No network calls | Optimistic only. Next 16 docs say Proxy is not for authorization |
| 2 | `(workspace)` / `(canvas)` layouts | `getCurrentUser()` calls NestJS `/me` with the forwarded cookie. A `401` redirects to sign-in | Real session check, streamed behind `<Suspense>` |
| 3 | `projects/[projectId]/layout.tsx` | Loads the project and the user's **per-project role** (R16). Pages that need a role the user lacks show "no access" | UX gating |
| 4 | NestJS | Checks the session and role on every REST call, socket event and Yjs connection | **Authoritative** |

**Role-based experiences (R6):** the sidebar and the project overview show only the sections that fit the user's role in that project.
Every role sees Overview, Requirements, Reviews, Versions, Tasks, Chat and Files. Engineers read the Requirements transcript; Requirements users write it. Only Engineers and the Owner/Admin see Diagrams, and only the Owner/Admin sees Settings ([app-layout.md § 2.4](app-layout.md#24-what-each-role-sees-r6-r15-r16), ADR-0036).

## 5. Layout hierarchy

| Layout | Provides |
|---|---|
| Root | Geist fonts, `src/shared/styles/globals.css`, `AppProviders` (theme, Query, nuqs), toaster |
| (marketing) | Minimal public header and footer |
| (auth) | Centered card, logo |
| (workspace) | Session check, `RealtimeProvider` (Socket.IO), the app shell from [app-layout.md](app-layout.md): collapsible sidebar (global screens, project list with each project's sub-menu), top bar (breadcrumb, ⌘K command menu, presence avatars, Share, + New, notification bell, avatar menu) |
| (workspace) `[projectId]` | Project context (project, my role), joins the project's socket room |
| (canvas) | Session check, `RealtimeProvider`, full-bleed area, `DesktopOnlyGate` |
| (canvas) `[projectId]` | Project context and role gate. The page creates the Yjs provider for the diagram |

## 6. Component architecture

### Server vs client components
- **Server Components by default.** Pages and layouts are server components that load data and compose feature components.
- **Client Components** (`"use client"`) are used only where needed: interactivity, browser APIs, TanStack Query hooks, Zustand, Socket.IO, Yjs and React Flow.
- **Keep the client boundary low.** A server page renders a client island. It doesn't make the whole page a client component.
- The canvas editor and review view are client-side below the page level (A1). The page only checks access and passes ids.

### Composition
- `shared/ui` contains primitives (shadcn). `shared/components` contains generic composites. `features/*/components` contains product UI.
- Feature components get data from their feature's hooks, or as props from a server page. They don't import another feature's internals.
- Prefer composition (`children`, slots) over boolean prop explosions. Variants are defined with `cva`.

### Cache Components rules (Next 16 with `cacheComponents: true`)
- Reading the session (cookies) happens at **request time**. Authenticated UI streams behind `<Suspense>` with a skeleton fallback.
- Never call `cookies()` or `headers()` inside a plain `"use cache"` function. Read them outside and pass the values in, or use `"use cache: private"`.
- Cache keys and tags use stable ids (`userId`, `projectId`). Tokens and personal data never go into them.
- Server-side caching of NestJS reads is opt-in per call and must be invalidated when the data changes. Live data relies on TanStack Query in the browser instead.

## 7. State management

| State | Home | Examples | Decision |
|---|---|---|---|
| Server data | **TanStack Query** | Projects, members, diagram list, versions, comments, chat history, notifications | A8, ADR-0008 |
| Diagram content and presence | **Yjs** doc + awareness | Nodes, edges, positions, labels, cursors, selections | A6, ADR-0006 |
| Client UI state | **Zustand** (small per-feature stores) | Active canvas tool, open panels, sidebar collapsed | A10, ADR-0009 |
| URL state | **nuqs** | Active tab, filters, selected node id, open comment thread | A14, ADR-0009 |
| Form state | **React Hook Form** | Sign-in, invite, settings, comment composer | A11, ADR-0010 |
| Local state | `useState` / `useReducer` | Toggles that nothing else needs | — |
| Theme | next-themes | System / light / dark | A15, ADR-0013 |

Rules:
- Never copy server data into Zustand. Read it from the Query cache.
- Never put diagram content in Zustand or Query. Yjs is the only source for the live diagram, and a version snapshot is fetched as immutable server data.
- If state should survive a reload or be shareable by link, it belongs in the URL.

## 8. Data fetching and API integration

### Contract (A3, A9, ADR-0003)
- NestJS publishes an OpenAPI spec. The client generates **types only** with `openapi-typescript`, written to `src/shared/api/generated/schema.d.ts` (never edited by hand).
- `openapi-fetch` provides a typed client. There are two instances:
  - **Server client** (`shared/api/server-client.ts`, imported with `server-only`): forwards the incoming request's `cookie` header.
  - **Browser client** (`shared/api/browser-client.ts`): `credentials: "include"`, so the parent-domain cookie is sent (A2).
- Both clients go through shared middleware that turns failures into `ApiError` (§ 12).

### Read paths (A1, A8)
1. **First view:** a Server Component prefetches with the server client into a request-scoped `QueryClient`, then wraps the client island in `<HydrationBoundary state={dehydrate(queryClient)}>`.
2. **After hydration:** client components call `useQuery` / `useSuspenseQuery` with the **same query options**, so the cache is already warm.
3. **Live updates:** socket events update or invalidate the matching query keys (§ 9).

Each feature owns its query options and keys in `features/<f>/api/`:

```ts
// features/projects/api/project-queries.ts
export const projectKeys = {
  all: ["projects"] as const,
  detail: (id: string) => ["projects", id] as const,
};

export const projectDetailQuery = (client: ApiClient, id: string) =>
  queryOptions({
    queryKey: projectKeys.detail(id),
    queryFn: () => unwrap(client.GET("/projects/{id}", { params: { path: { id } } })),
  });
```

### Mutations
- `useMutation` calls the browser client. On success it updates the cache directly (`setQueryData`) when the response contains the new entity, and otherwise invalidates the affected keys.
- **Optimistic updates** are used where latency hurts: sending chat messages, posting comments, toggling read state. Each has a rollback in `onError`.
- Requests are cancelled through TanStack Query's `AbortSignal`, which is passed to `openapi-fetch`.

### Validation
- The generated types cover the contract at compile time.
- Zod validates **user input** (forms), and **untrusted runtime data** at the boundaries: socket event payloads, URL params and AI tool outputs.

## 9. Real-time

Coordify uses two separate real-time connections, each with a single job.

### 9.1 Socket.IO: chat, notifications, live updates (A7, ADR-0007)
- One connection per signed-in session, created by `RealtimeProvider` in `shared/realtime/`. It uses `withCredentials: true` so the session cookie authenticates it.
- The client joins **project rooms** when a project layout mounts and leaves them on unmount.
- Event names and payload types are defined in `shared/realtime/events.ts` (Proposed: mirrored from the backend's definitions).
- Features subscribe through hooks (`useSocketEvent(event, handler)`) and update the Query cache:

| Event (example) | Cache action |
|---|---|
| `chat.message.created` | Append to `["chat", projectId]` |
| `comment.created` | Add to `["comments", versionId]` |
| `notification.created` | Prepend to `["notifications"]` and update the unread count |
| `version.status.changed` | Invalidate `["versions", projectId]` |
| `member.role.changed` (me) | Invalidate the project and its role, which re-runs the role gate (edge case: role changed while online) |

- After a reconnect, the client invalidates the active project's queries to catch anything missed while offline.

### 9.2 Yjs: canvas co-editing and presence (A5, A6, ADR-0005, ADR-0006)
- Each diagram is one `Y.Doc`. Nodes and edges are stored in `Y.Map`s keyed by id.
- A binding layer (`features/diagrams/canvas/yjs-binding.ts`) syncs React Flow's nodes and edges to and from the Y.Doc. **React Flow renders; Yjs is the source of truth.**
- **Awareness** carries each user's cursor position, selection, name and presence color (D18). The `presence` feature renders avatars and cursors from it.
- The provider is created by `shared/realtime/create-yjs-provider.ts`. Whether it is `HocuspocusProvider` or `y-websocket` follows the backend's choice (open item O4). It authenticates with the session cookie.
- Offline edits stay in the local doc and merge automatically on reconnect. A local IndexedDB copy is **optional** (Proposed, not decided).
- **Versions (R20):** submitting a version asks NestJS to snapshot the current doc state. The review view loads that immutable snapshot over REST and shows it read-only. The live draft keeps changing independently.
- Undo/redo uses `Y.UndoManager`, scoped to the local user's changes.

## 10. Authentication integration (A2, T4, ADR-0002)

- **Topology:** the frontend is at `app.<domain>` and NestJS at `api.<domain>`. Better Auth's session cookie is scoped to the **parent domain** (`.<domain>`) with `HttpOnly`, `Secure` and `SameSite=Lax`. It therefore reaches NestJS from the browser over REST and WebSockets, and the Next server receives it on page requests.
- **Development:** `localhost:3000` (Next) and `localhost:4000` (Nest, for example). Cookies ignore ports, so the session is shared without extra configuration. CORS on NestJS allows the app origin with credentials.
- **Sign-in and sign-up:** forms call Better Auth's endpoints on NestJS (through the Better Auth client or the typed client), then navigate with `router.replace(next ?? "/home")` (ADR-0036).
- **Reading the session on the server:** `features/auth/server/get-current-user.ts` (`server-only`) calls `/me` with the forwarded cookie and returns a **narrow** user `{ id, name, email, image }`. It is wrapped in React `cache()` so it runs once per request.
- **In the browser:** a `useCurrentUser()` query reads the same data. Signing out clears the Query cache, disconnects the sockets, and redirects.
- **Unauthorized responses:** see § 12.
- **Invites (J1):** `/invite/[token]` shows the project and role. A signed-out user is sent to sign-up or sign-in with `next` set back to the invite.

## 11. AI integration (A12, T9, ADR-0011)

- All AI runs in NestJS. The frontend uses **Vercel AI SDK UI** hooks (`useChat` and related), pointed at NestJS endpoints with credentials included.
- **Requirements chat (R12, R24):** `useChat` per project. The persisted transcript is the requirements document. Engineers read it in a read-only transcript view.
- **Engineer AI (R22):** drafting from requirements, inline suggestions, AI review and plain-language explanations stream from separate NestJS endpoints.
  - A drafted diagram is applied to the Y.Doc **as a single transaction**, so collaborators see it appear at once and it can be undone in one step.
  - Suggestions and review findings are shown in the AI panel and are applied only when the user accepts them.
- **UX:** streaming text (D16), a Stop button, a retry on error, and clear AI labeling.
- **Backend requirement (O5):** NestJS must stream the AI SDK UI message format.

## 12. Error handling (A21, ADR-0015)

### The `ApiError` model
All API failures are turned into one class in `shared/api/errors.ts`:

```ts
class ApiError extends Error {
  status: number;                                // HTTP status; 0 = network failure
  code: string;                                  // backend error code, e.g. "PROJECT_NOT_FOUND"
  fieldErrors?: Record<string, string[]>;        // validation errors by field
}
```

| Case | On the server (RSC) | In the browser |
|---|---|---|
| 401 | `redirect("/sign-in?next=…")` | Global `QueryCache` / `MutationCache` `onError` → clear the cache and redirect to sign-in |
| 403 | Render the "no access" state | "No access" state, or a toast for mutations |
| 404 | `notFound()` | Not-found state in the section |
| 422 / 400 with `fieldErrors` | — | Mapped onto the form fields with RHF `setError` |
| 5xx / network | Thrown → nearest `error.tsx` | Query: inline error with retry. Mutation: error toast |

### Boundaries
- `error.tsx` in each route group (`(workspace)`, `(canvas)`, `(auth)`) plus `global-error.tsx`. They show a friendly message and a retry (`reset()`), and report to Sentry.
- Risky widgets, such as the AI panel and comments, get their own error boundaries, so a failure doesn't take the canvas down.
- **Real-time:** a connection-status indicator shows *connected*, *reconnecting* or *offline*. Editing is never blocked, because Yjs merges offline edits on reconnect.

### Monitoring (A16, ADR-0014)
- Sentry's Next.js SDK captures client, server and edge errors and performance traces.
- `shared/lib/logger.ts` is the only logging entry point. Feature code never calls Sentry directly.
- Personal data and tokens are scrubbed before events are sent.

## 13. Loading strategy

- **Route level:** `loading.tsx` with skeletons that match the page layout (D16).
- **Section level:** `<Suspense>` around the parts that wait on the session or slow data, so the shell paints first (the Cache Components pattern).
- **Client queries:** `useSuspenseQuery` under a Suspense boundary for blocking content, and `useQuery` with inline skeletons for secondary panels.
- **Actions:** spinner and pending state on the button. Optimistic UI where it applies.
- **Prefetching:** `<Link>` prefetching is on by default. `prefetch={true}` is added to frequently used per-id links (for example `/projects/[id]`), because `partialPrefetching` is enabled.

## 14. Forms (A11, ADR-0010)

- React Hook Form + Zod (`zodResolver`), rendered with shadcn's field components.
- Schemas live in `features/<f>/schemas/` and are named `<thing>-schema.ts`. Form value types are inferred with `z.infer`.
- Submitting calls a mutation. Server `fieldErrors` are mapped onto fields, and other errors appear as a form-level message or toast.
- Every input has a visible label, errors are linked with `aria-describedby`, and focus moves to the first invalid field on submit.

## 15. Type organization

| Kind | Location | Rule |
|---|---|---|
| API contract types | `shared/api/generated/schema.d.ts` | Generated. Never edited. Regenerated when the backend contract changes |
| API type aliases | `shared/api/types.ts` | Readable aliases, e.g. `type Project = components["schemas"]["Project"]` |
| Feature types | `features/<f>/types.ts` | UI-specific types and view models |
| Validation schemas | `features/<f>/schemas/` | Zod. Inferred types are exported next to them |
| Socket event types | `shared/realtime/events.ts` | Payload types plus Zod schemas for runtime checks |
| Shared utility types | `shared/lib/types.ts` | Generic helpers only |

## 16. Testing strategy (A22, ADR-0016)

| Layer | Tool | Scope | Notes |
|---|---|---|---|
| Unit / component | Vitest + React Testing Library | `shared/ui`, `shared/components`, hooks, Zustand stores, utilities, feature components | API modules are mocked with `vi.mock`. No MSW. Test files are colocated (`*.test.ts(x)`) |
| Component workshop | Storybook | `shared/ui`, `shared/components`, key presentational feature components | Every story is checked in both themes. The **a11y addon** is the automated accessibility check |
| End-to-end | Playwright | Journeys J1–J4 | Co-editing and presence are tested with **two browser contexts** on the same diagram. Specs live in `tests/e2e/` |

Rules: test behavior, not implementation details. Query elements by role and label. Every bug fix comes with a test that would have caught it.

## 17. Code conventions

- **File names** are kebab-case everywhere, e.g. `project-card.tsx`, `use-project.ts` (A20).
- **Component content** (A23): each component keeps its copy, links, labels and option lists in a `<COMPONENT>_CONTENT` object (`as const`) at the top of its own file. Never hard-code strings in JSX, and don't create separate constants files.
- Use **named exports** only (Proposed). Default exports are allowed only where Next requires them (pages, layouts and other route files).
- **Imports** use the `@/` alias for cross-directory imports and relative imports only within the same folder. Boundaries are enforced by ESLint (A19, open item O7).
- **Naming:** components are `PascalCase`, hooks are `useThing`, Zustand stores are `useThingStore`, query options are `thingQuery` / `thingsQuery`, keys are `thingKeys`, and schemas are `thingSchema`.
- **Server-only code** imports `server-only` and lives in a `server/` subfolder of its feature or in `shared/api/server-client.ts`.
- **Environment variables** are read only through `shared/config/env.ts` (validated with Zod). Only `NEXT_PUBLIC_*` values reach the client.
- Use **tokens only**: no raw hex or oklch values, no arbitrary pixel sizes in components (see the implementation guidelines).

## Known repo issues

Found during discovery. They are fixed at the start of implementation (T11):

| Id | Issue | Fix |
|---|---|---|
| I1 | `components.json` points to `src/shared/styles/global.css`, but the file is `src/app/globals.css` | Move the tokens to `src/shared/styles/globals.css` (A18) and align `components.json` |
| I2 | The `utils` alias is `@/lib/utils`, but the file is `src/shared/lib/utils.ts` | Point the alias at `@/shared/lib/utils` |
| I3 | `--font-sans: var(--font-sans)` refers to itself, so Geist never applies | Map `--font-sans` to the font variable set in the root layout |
| I4 | The `shadcn` CLI is a runtime dependency | Move it to `devDependencies` |
