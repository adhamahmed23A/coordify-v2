# Coordify Backend Architecture

> Phase 2: modules and folder structure. Features (F1–F12), permissions and the stack are in [requirements.md](requirements.md).
> Client-side contract: [client/docs/architecture.md](../../client/docs/architecture.md).

## 1. Shape

One NestJS app, a **modular monolith**. Hocuspocus (Yjs) runs in the same process on its own WebSocket path,
so one deploy serves REST, auth and co-editing. Socket.IO arrives with chat and notifications (F8, F9, later).

## 2. Folder structure

```
server/
  docs/                    requirements.md, architecture.md, later: database.md, api.md
  drizzle/                 generated SQL migrations (never edited by hand)
  test/                    e2e tests (Supertest)
  docker-compose.yml       local Postgres + MinIO
  src/
    main.ts                bootstrap: CORS, cookies, pipes, filters, OpenAPI
    app.module.ts          imports every module, nothing else
    config/                Zod env schema, typed ConfigService
    database/              Drizzle client provider, schema barrel for drizzle-kit
    common/                cross-cutting, no business logic:
      filters/               ApiError filter -> { status, code, message, fieldErrors? }
      decorators/            @CurrentUser()
      errors/                error codes
    infra/                 adapters to outside services, no business logic:
      mail/                  MailService (Resend + React Email templates)
      storage/               StorageService (S3 / MinIO)
      ai/                    AiService (Vercel AI SDK model provider)
    modules/
      auth/                F1  Better Auth instance, SessionGuard
      users/               F1  /me, profile
      projects/            F2  projects, members, invites, ProjectRoleGuard + @ProjectRoles()
      diagrams/            F4  diagram CRUD, Hocuspocus server + persistence
      versions/            F5  snapshots, review comments, approve / send back
      requirements/        F3  requirements chat: conversation, messages, attachments
      design-ai/           F6  draft, suggest, review, explain
      usage/               F12 Free plan AI limit
```

Inside every module, the same files:

```
projects/
  projects.module.ts
  projects.controller.ts     HTTP only: routes, guards, DTOs, OpenAPI. No logic
  projects.service.ts        business rules + Drizzle queries
  projects.schema.ts         Drizzle tables this module owns
  dto/                       Zod schemas via nestjs-zod (request + response)
  guards/                    only if the module exports a guard
  projects.service.spec.ts   unit tests next to the code
```

A module grows sub-files (`invites.service.ts`, `members.controller.ts`) when one file gets too big. Not before.

## 3. Rules

1. **Split by feature, not by file type.** Everything for projects lives in `modules/projects/`.
2. **One owner per table.** Only the owning module writes a table. Others call its exported service.
3. **Controllers are thin.** Validate, authorize, call the service, return. Rules live in services.
4. **No repository layer yet.** Services call Drizzle directly. Add a repository when a service's queries become hard to read.
5. **`common/` and `infra/` hold no business logic.** If code knows what a "project" is, it belongs in a module.
6. **Dependencies point one way:** feature modules → `projects` / `auth` / `usage` → `infra` → `database` / `config`. No cycles; a `forwardRef` is a design smell.
7. **Authentication vs authorization:** `auth` answers "who are you?", `projects` answers "what can you do in this project?".

## 4. Boundary decisions

| Question | Owner | Why |
|---|---|---|
| Guard: "member of this project with role X" | `projects` exports `ProjectRoleGuard` + `@ProjectRoles()` | It owns the members table. Every other module imports it, so the permission matrix lives in one place |
| Approve a version | `versions` endpoint, protected by `@ProjectRoles('owner','admin')` | Who may approve is a role check (projects); what can be approved (only a submitted version) is a versions rule |
| Free plan AI limit | `usage` exports `UsageService.consume(userId)`, called by `requirements` and `design-ai` before each AI call | Plans are business rules; `infra/ai` stays a dumb adapter. One counter for all AI features (ADR-0038) |
| Snapshot from the live Yjs doc | `versions` asks `diagrams` (`DiagramsService.getDocState(id)`) | `diagrams` owns the Yjs document. If Hocuspocus is ever swapped, only `diagrams` changes |
| Invite email | `projects` calls `MailService.sendInvite()` in `infra/mail` | Resend is hidden behind one service: swapping providers touches one folder, and tests mock `MailService` |
