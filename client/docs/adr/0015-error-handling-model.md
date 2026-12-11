# ADR-0015: One ApiError model and layered boundaries

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A21

## Context
Errors come from REST (server and browser paths), sockets, Yjs, AI streams and rendering. The UX must stay calm (D1) and accessible (R19).

## Problem
How are errors represented, routed and shown?

## Decision
- One `ApiError` type `{ status, code, message, fieldErrors? }` comes out of the shared API client middleware.
- `401` redirects to sign-in (server `redirect()`, or the global Query handler in the browser). `403` shows a no-access state. `404` uses `notFound()`.
- Field errors are mapped onto React Hook Form. Other mutation failures show a toast. Query failures show inline with a retry.
- `error.tsx` in each route group, plus `global-error.tsx`, report to Sentry. Risky widgets get their own boundaries.
- Real-time problems show a connection-status indicator. Editing continues offline, and Yjs merges on reconnect.

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Single normalized model + layered boundaries** | Predictable, testable, consistent UX | Some upfront plumbing |
| Ad-hoc try/catch per call | No plumbing | Inconsistent UX; easy to swallow errors |

## Reasoning
Consistency across many error sources, with each error shown at the smallest useful scope.

## Trade-offs and consequences
- Features rarely catch errors themselves, and must not swallow them.
