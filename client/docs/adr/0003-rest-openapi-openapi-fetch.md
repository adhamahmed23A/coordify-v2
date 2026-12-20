# ADR-0003: REST + OpenAPI with openapi-typescript and openapi-fetch

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A3, A9

## Context
Client and server are independent packages with no shared workspace (T6), but both are TypeScript. End-to-end types are wanted without a shared package.

## Problem
What API style and typing strategy should the client use?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **REST + OpenAPI codegen** | NestJS generates the spec natively; typed client without a shared package | The spec must be kept accurate (decorators) |
| GraphQL + codegen | Flexible queries, subscriptions | More setup; caching complexity; real-time is already covered elsewhere |
| REST with hand-written types | Simple | Types drift from the backend |

Codegen tools compared:
| Tool | Pros | Cons |
|---|---|---|
| **openapi-typescript + openapi-fetch** | Types only, plus a tiny typed fetch; works in RSC and the browser; explicit query code | Query options are written per feature |
| Orval | Generates TanStack Query hooks | More generated code; hooks don't fit RSC |
| Hey API | SDK + Query plugins | Younger tool |

## Decision
REST described by an OpenAPI spec from NestJS. The client generates types with **openapi-typescript** and calls the API through **openapi-fetch**. Features write their own TanStack Query options on top.

## Reasoning
One typed client serves both the server and browser paths of ADR-0001, and the architecture stays explicit and readable (R7).

## Trade-offs and consequences
- `shared/api/generated/` is never edited by hand. It is regenerated whenever the contract changes.
- The backend must keep its OpenAPI decorators accurate.
