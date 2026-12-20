# ADR-0001: Hybrid data flow

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A1

## Context
Next.js 16 (App Router, `cacheComponents` on) talks to a separate NestJS backend (T1, T2).
The app mixes ordinary pages (project lists, settings), heavily live data (chat, notifications) and a fully interactive canvas (R4).

## Problem
Which layer fetches what: the Next server, the browser, or both?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Hybrid**: RSC loads the first view; browser fetches interactive and live data; canvas client-only | Fast first paint; live data handled where it belongs; uses Next's strengths | Two fetch paths that must agree (server initial data → client cache) |
| Client-first SPA style | One fetch path; Next server nearly stateless | Loading spinners on every page load; ignores RSC and streaming; weaker portfolio story |
| Next as a full BFF (RSC + Server Actions for everything) | Single HTTP surface for the browser | Extra hop on every mutation; awkward to reconcile live updates with RSC refreshes; duplicates the NestJS API |

## Decision
**Hybrid.** Server Components prefetch the first view of normal pages from NestJS, forwarding the session cookie, and hand it to TanStack Query through `HydrationBoundary`. After that, the browser fetches and mutates directly against NestJS. The canvas is entirely client-side over WebSockets.

## Reasoning
It gives fast, streamed first loads without fighting real-time, and it demonstrates sound use of RSC (R7, portfolio wins).

## Trade-offs and consequences
- Query options are shared between server prefetch and client hooks, so both paths use the same keys.
- Two API clients are needed: a server one (forwards cookies) and a browser one (`credentials: "include"`). See ADR-0003.
- Session-dependent RSC output is request-time and streams behind `<Suspense>`.
