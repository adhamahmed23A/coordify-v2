# ADR-0008: TanStack Query for server state

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A8

## Context
The hybrid flow (ADR-0001) needs a browser cache that accepts RSC initial data and stays in sync with socket events (ADR-0007).

## Problem
Which client-side server-state library, if any?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **TanStack Query** | Rich mutations and optimistic updates; `setQueryData` from socket events; `HydrationBoundary`; covered in the bundled Next 16 docs | Larger API to learn |
| SWR | Lighter | Fewer mutation and optimistic tools |
| No library (RSC + Server Actions + `use()`) | No dependency | Hard to keep in sync with live events |

## Decision
**TanStack Query**, with query options defined per feature, RSC prefetch and hydration, and socket-driven cache updates.

## Reasoning
It is the best fit for live, mutation-heavy collaborative data on top of RSC-provided initial data.

## Trade-offs and consequences
- Query keys are designed per feature and documented in each feature's `api/` folder.
- A request-scoped `QueryClient` is used on the server and a singleton in the browser.
