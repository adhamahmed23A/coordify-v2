# Coordify Backend Requirements

> Backend-only decisions. The product requirements live in the client docs and are not repeated here:
> [product-context.md](../../client/docs/product-context.md) (R1–R29, journeys, edge cases),
> [architecture.md](../../client/docs/architecture.md) (T1–T12) and [adr/](../../client/docs/adr/README.md).

**Guiding rule: best practice without over-engineering.** One NestJS app (a modular monolith), one database,
no microservices, queues or caches until a real need shows up.

## 1. Features

Short ids used across the server docs, mapped to the client requirements.

| Id | Feature | Client source |
|---|---|---|
| F1 | Auth and account: email and password, Google, GitHub | T4, ADR-0002 |
| F2 | Projects, members, invites, roles | R14–R16, J1 |
| F3 | Requirements AI chat with attachments | R12, R24, R26, ADR-0011 |
| F4 | Diagrams and co-editing (Hocuspocus) | R4, R10, ADR-0006 |
| F5 | Versions and reviews | R13, R20, R21 |
| F6 | Engineer AI | R22 |
| F7 | Tasks (changed, see § 2) | R27 |
| F8 | Project chat | R28 |
| F9 | Notifications | R17 |
| F10 | Files | ADR-0036 |
| F11 | Statistics | R29 |
| F12 | Plans and AI usage limits | ADR-0038 |

Backend decisions not in the client docs (owner, 2026-12-18):
- Exactly one Owner per project. The Owner appoints Admins, and an Admin can never remove or demote the Owner.
- A removed member's tasks become unassigned and stay in the project.
- Any member proposes tasks; see the task flow in § 2.

## 2. Permission matrix

Decided with the owner on 2026-12-18. Owner = exactly one per project, full access. Admin = appointed by the Owner, with limits.
Requirements users comment and talk to the requirements AI; Engineers build the design.

| Action | Owner | Admin | Engineer | Requirements |
|---|---|---|---|---|
| Delete project / transfer ownership | ✅ | ❌ | ❌ | ❌ |
| Appoint or remove an Admin | ✅ | ❌ | ❌ | ❌ |
| Plan and billing | ✅ | ❌ | ❌ | ❌ |
| Update project settings | ✅ | ✅ | ❌ | ❌ |
| Invite member / change role / remove member | ✅ | ✅ Engineers and Requirements only, never the Owner or other Admins | ❌ | ❌ |
| Write in the requirements AI chat | ✅ | ✅ | ❌ read only | ✅ |
| Read the requirements transcript | ✅ | ✅ | ✅ | ✅ |
| View diagram drafts | ✅ | ✅ | ✅ | ❌ (submitted versions only) |
| Create / edit / delete a diagram | ✅ | ✅ | ✅ | ❌ |
| Use engineer AI | ✅ | ✅ | ✅ | ❌ |
| Submit a version | ✅ | ✅ | ✅ | ❌ |
| Comment on a version | ✅ | ✅ | ✅ | ✅ |
| Approve / send back a version | ✅ | ✅ | ❌ | ❌ |
| Create a task (goes live directly) | ✅ | ✅ | ❌ | ❌ |
| Propose a task (needs Owner/Admin approval) | — | — | ✅ | ✅ |
| Send an AI suggestion to the recommended tasks list | ✅ | ✅ | ✅ | ✅ |
| Approve / reject a proposed or AI-suggested task | ✅ | ✅ | ❌ | ❌ |
| Edit / delete a task | ✅ | ✅ | own proposed tasks, until approved | own proposed tasks, until approved |
| Change status of a task assigned to me | ✅ | ✅ | ✅ | ✅ |
| Create a chat channel | ✅ | ✅ | ❌ | ❌ |
| Post in a channel / send a DM | ✅ | ✅ | ✅ | ✅ |
| Delete a message or file | ✅ any | ✅ any | own only | own only |
| Upload a file | ✅ | ✅ | ✅ | ✅ |
| View project stats | ✅ | ✅ | ✅ | ✅ |

**Task flow (changes R27, needs a client ADR later):** a task proposed by any Engineer or Requirements member, or an AI suggestion sent from the chat
with a button, lands in the project's **recommended tasks** list with status `proposed`. The Owner or an Admin approves it
(it becomes a normal task) or rejects it. When the Owner works alone, they create tasks directly, so no special "solo mode" is needed.

## 3. Backend rules

| Area | Requirement |
|---|---|
| API | REST with an accurate OpenAPI spec; the client generates its types from it (ADR-0003) |
| Errors | Every error returns `{ status, code, message, fieldErrors? }`; codes like `PROJECT_NOT_FOUND` (ADR-0015) |
| Auth transport | CORS allows the app origin with credentials; cookie works for REST, Socket.IO and Yjs (ADR-0002) |
| Authorization | Every project route checks membership and role; never trust the client |
| Real-time | Self-hosted Socket.IO and Yjs (T3); missed events are recovered by the client refetching |
| AI | Provider keys stay on the server (T9); streams can be cancelled; failures and slow responses are handled |
| Validation | Every request body, param and query is validated; socket payloads too |
| Performance | Paginate lists (messages, notifications, activity); add indexes where queries need them. No cache layer in v1 |
| Security | Rate limiting on auth and AI, file type and size limits, no secrets in code |
| Deployment | One Docker image plus a database (T5); config from environment variables |
| Testing | Unit tests for services with real logic, e2e tests for API routes and guards. No coverage targets |
| Logging | Pino structured logs; error reporting later |

## 4. Tech stack (owner, 2026-12-18)

| Concern | Choice | Why |
|---|---|---|
| Framework | NestJS, one app split into modules (modular monolith) | T2; no microservices until there's a real need |
| Database | PostgreSQL | Relational data (projects, members, roles, tasks) with strong integrity |
| ORM / queries | Drizzle | Type-safe SQL, schemas in TypeScript, plain migrations |
| Auth | Better Auth: email and password, Google, GitHub | T4 |
| Validation + OpenAPI | Zod through nestjs-zod | One schema validates the request and documents it (ADR-0003) |
| Live updates | Socket.IO gateway | ADR-0007 |
| Co-editing | Hocuspocus, persisted in Postgres | Answers client open item O4 |
| AI | Vercel AI SDK | Streams the AI SDK UI format the client expects (O5) |
| Files | S3-compatible storage: Cloudflare R2 in prod, MinIO locally | Files stay out of the database |
| Email | Resend + React Email | |
| Config | @nestjs/config with Zod env validation | The app refuses to start with bad config |
| Logging | Pino | Structured, fast logs |
| Testing | Jest + Supertest | NestJS defaults |
| Local services | Docker Compose for Postgres and MinIO | Learned during Phase 5 setup |
| Code quality | ESLint + Prettier | |

Not now: Redis, queues, microservices. Add them only when a measured need appears.

## 5. Priority (owner, 2026-12-18)

| Order | Feature | Scope | Why this order |
|---|---|---|---|
| 1 | F1 Auth and account | v1 | Everything depends on knowing the user |
| 2 | F2 Projects and members | v1 | Every other feature is scoped to a project and a role |
| 3 | F4 Diagrams and co-editing | v1 | The core product (R8, R10) |
| 4 | F5 Versions and reviews | v1 | Completes the main journey J3 → J4 |
| 5 | F3 Requirements chat | v1 | AI is central to the product |
| 6 | F6 Engineer AI | v1 | |
| 7 | F12 Plans: Free AI limit only | v1 | Small, and protects AI costs. Payments later |
| 8 | F7 Tasks | later | |
| 9 | F8 Project chat | later | |
| 10 | F9 Notifications | later | Invite emails are part of F2 in v1 |
| 11 | F10 Files | later | Chat attachments (F3) use the same storage in v1 |
| 12 | F11 Statistics | later | Needs activity data from all the others |
