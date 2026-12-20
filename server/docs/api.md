# Coordify API Contract (v1)

> Phase 4. Permissions: [requirements.md § 2](requirements.md). Tables: [database.md](database.md).
> Client side: ADR-0003 (OpenAPI types), ADR-0011 (AI stream format), ADR-0015 (error model).

## Conventions (owner, 2026-12-18)

- Base path `/api/v1`. Better Auth keeps its own `/api/auth/*`.
- Nesting is at most 2 levels: a collection under its parent (`/projects/:projectId/diagrams`), then the item on its own (`/diagrams/:id`).
- Actions with their own rules get their own route: `POST /versions/:id/approve`, never `PATCH { status }`.
- Pagination: cursor (`?cursor=&limit=`) for messages; `?page=&limit=` for short lists. List responses are `{ items, nextCursor }` or `{ items, total }`.
- JSON in camelCase. Dates are ISO 8601 strings. IDs are UUIDs.
- Every request body, param and query is a Zod schema (nestjs-zod), which also produces the OpenAPI spec at `/api/docs`.
- Auth: the Better Auth session cookie on every request (ADR-0002). Role = the minimum project role; Owner and Admin always pass Engineer checks.
- **Authorization on item routes** (`/diagrams/:id`): the guard loads the item's `project_id` first, then checks membership. Never trust a project id from the client.

## Errors (ADR-0015)

Every error: `{ status, code, message, fieldErrors? }`

| Status | When | Example codes |
|---|---|---|
| 400 | Validation failed | `VALIDATION_FAILED` (with `fieldErrors`) |
| 401 | No or expired session | `UNAUTHENTICATED` |
| 403 | Signed in, but role too low | `FORBIDDEN`, `NOT_PROJECT_MEMBER` |
| 404 | Doesn't exist, or the user may not know it exists | `PROJECT_NOT_FOUND`, `DIAGRAM_NOT_FOUND` |
| 409 | Conflicts with the current state | `VERSION_NOT_IN_REVIEW`, `INVITE_ALREADY_ACCEPTED`, `ALREADY_MEMBER` |
| 410 | Gone | `INVITE_EXPIRED` |
| 413 | File too large | `FILE_TOO_LARGE` |
| 429 | Limit reached | `AI_DAILY_LIMIT_REACHED`, `RATE_LIMITED` |

## Auth and account (`auth`, `users`)

| Method | Path | Who | Notes |
|---|---|---|---|
| * | `/api/auth/*` | public | Better Auth: email sign-up/sign-in, Google, GitHub, sign-out, session |
| GET | `/me` | signed in | `{ id, name, email, image, plan }` |
| PATCH | `/me` | signed in | name, image |
| GET | `/me/usage` | signed in | `{ used, limit, resetsAt }` for the Free AI limit |

## Projects, members, invites (`projects`)

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/projects` | signed in | my projects, with my role in each |
| POST | `/projects` | signed in | creator becomes Owner |
| GET | `/projects/:projectId` | member | |
| PATCH | `/projects/:projectId` | Admin | name, description, type |
| DELETE | `/projects/:projectId` | Owner | soft delete (30-day purge) |
| POST | `/projects/:projectId/restore` | Owner | within 30 days |
| POST | `/projects/:projectId/transfer-ownership` | Owner | `{ userId }`; old Owner becomes Admin |
| GET | `/projects/:projectId/members` | member | |
| PATCH | `/projects/:projectId/members/:userId` | Admin | `{ role }`; only the Owner sets or removes `admin`; nobody changes the Owner |
| DELETE | `/projects/:projectId/members/:userId` | Admin | same limits; their tasks become unassigned (later) |
| POST | `/projects/:projectId/leave` | member | the Owner must transfer ownership first |
| GET | `/projects/:projectId/invites` | Admin | pending invites |
| POST | `/projects/:projectId/invites` | Admin | `{ email, role }`; sends the email |
| DELETE | `/invites/:id` | Admin | revoke |
| GET | `/invites/:token` | public | preview: project name, inviter, role |
| POST | `/invites/:token/accept` | signed in | the session email must match the invite |

## Diagrams (`diagrams`)

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/projects/:projectId/diagrams` | Engineer | |
| POST | `/projects/:projectId/diagrams` | Engineer | creates the row and an empty doc |
| GET | `/diagrams/:id` | Engineer | metadata only |
| PATCH | `/diagrams/:id` | Engineer | rename |
| DELETE | `/diagrams/:id` | Engineer | soft delete |
| WS | `/collab` | Engineer | Hocuspocus; document name = diagram id; cookie checked in `onAuthenticate` |

## Versions and reviews (`versions`)

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/projects/:projectId/versions` | member | Reviews page; `?status=in_review` |
| GET | `/diagrams/:id/versions` | member | version history |
| POST | `/diagrams/:id/versions` | Engineer | submit; replaces the latest if it's still `submitted` |
| GET | `/versions/:id` | member | metadata |
| GET | `/versions/:id/state` | member | the frozen Yjs snapshot, `application/octet-stream` |
| POST | `/versions/:id/start-review` | Admin | `submitted → in_review` |
| POST | `/versions/:id/approve` | Admin | `in_review → approved` |
| POST | `/versions/:id/request-changes` | Admin | `{ note }`; `in_review → changes_requested` |
| GET | `/versions/:id/comments` | member | flat list; the client builds the tree |
| POST | `/versions/:id/comments` | member | `{ body, elementId?, parentId? }`; only while `in_review` |
| PATCH | `/comments/:id` | author | edit body |
| DELETE | `/comments/:id` | author or Admin | |
| POST | `/comments/:id/resolve` · `/unresolve` | member | top-level comments only |

## Requirements chat (`requirements`)

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/projects/:projectId/conversations` | member | |
| POST | `/projects/:projectId/conversations` | Requirements or Admin | |
| PATCH | `/conversations/:id` | Requirements or Admin | rename |
| DELETE | `/conversations/:id` | Admin | |
| GET | `/conversations/:id/messages` | member | cursor pagination, oldest first |
| POST | `/conversations/:id/chat` | Requirements or Admin | streams the **AI SDK UI message format**; saves both messages; consumes 1 AI use |
| POST | `/projects/:projectId/attachments` | Requirements or Admin | multipart upload, size and type limits |
| GET | `/attachments/:id` | member | redirects to a short-lived signed URL |

Engineers read the transcript but can't write in it (requirements.md § 2).

## Engineer AI (`design-ai`)

All stream the AI SDK UI format and consume 1 AI use.

| Method | Path | Who | Notes |
|---|---|---|---|
| POST | `/diagrams/:id/ai/draft` | Engineer | from the project's requirements chats; the client applies it to the Yjs doc in one transaction |
| POST | `/diagrams/:id/ai/suggest` | Engineer | suggestions applied only when accepted |
| POST | `/diagrams/:id/ai/review` | Engineer | |
| POST | `/versions/:id/ai/explain` | member | plain-language explanation for non-technical users |
