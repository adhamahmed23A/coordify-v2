# ADR-0012: Route groups and the protection chain

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A13

## Context
There is a public landing page (R18), auth pages, a sidebar workspace (D13), and a full-bleed desktop-only canvas (D14, R23).
Roles are per project (R16). In Next 16, middleware is now `proxy.ts`, which is meant for optimistic checks only. With Cache Components, session reads are request-time.

## Problem
How are routes organized, and how are they protected?

## Decision
- Route groups: `(marketing)`, `(auth)`, `(workspace)` (sidebar shell) and `(canvas)` (full-bleed, `DesktopOnlyGate`). The full map is in [architecture.md § 4](../architecture.md#4-routing-architecture-a13-adr-0012).
- Protection has four layers:
  1. `proxy.ts` redirects when the session cookie is missing (optimistic).
  2. Group layouts verify the session through NestJS `/me`, streamed behind `<Suspense>`.
  3. The `[projectId]` layout gates by per-project role.
  4. NestJS is authoritative on every request.

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Layered checks as above** | Follows Next 16 guidance; fast redirects; the server stays the authority | Several layers to keep consistent |
| Authorization in `proxy.ts` | One place | Next docs advise against it; it would need network calls in Proxy |
| Client-side guards only | Simple | Content flashes; not secure |

## Reasoning
It matches the framework's guidance and keeps UX gating separate from real authorization.

## Trade-offs and consequences
- The role gate helper is shared by the workspace and canvas `[projectId]` layouts.
- A role change while online triggers a socket event that re-runs the gate.
