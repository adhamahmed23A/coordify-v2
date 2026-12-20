# ADR-0002: Same-site subdomains with a parent-domain session cookie

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A2, T4

## Context
Better Auth runs inside NestJS (T4), on a different origin from the Next.js app.
The session must reach NestJS from the browser (REST and WebSockets) and reach the Next server, for RSC reads (ADR-0001).
The deployment target is open (T5).

## Problem
How does one session cookie work across both origins and both transports?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Same-site subdomains** (`app.` / `api.`), cookie on the parent domain | Works for HTTP and WS; first-party cookies; host-agnostic; zero config on localhost (cookies ignore ports) | Both apps must share a registrable domain |
| Proxy `/api` through Next rewrites | One origin, no CORS | WebSockets can't reliably pass through rewrites, so a separate token handshake is needed |
| Fully cross-origin with `SameSite=None` + CORS | Any domains | Fragile under browser third-party cookie restrictions |

## Decision
Deploy as same-site subdomains. Better Auth sets an `HttpOnly; Secure; SameSite=Lax` session cookie scoped to the parent domain. NestJS allows the app origin with credentials (CORS).

## Reasoning
It is the only option that serves REST, Socket.IO and Yjs connections with the same cookie, and it doesn't depend on a particular host.

## Trade-offs and consequences
- Production needs a domain where both apps are subdomains.
- The browser API client and the socket clients send credentials (`credentials: "include"`, `withCredentials: true`).
- The Next server forwards the incoming `cookie` header on server-side calls.
