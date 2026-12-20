# ADR-0014: Sentry for error monitoring

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A16

## Context
The product is meant to be production-grade (R2). Errors happen on the client, the server and the edge.

## Problem
How are production errors and performance monitored?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Sentry** | Next.js SDK; errors, tracing, replay; free tier | External service |
| OpenTelemetry, self-hosted | Vendor-neutral | A collector and backend must be run |
| Defer | Nothing to set up | No production visibility |

## Decision
**Sentry** (Next.js SDK), reached only through `shared/lib/logger.ts`.

## Reasoning
Production maturity for little effort. T3 (self-hosted) applies to real-time infrastructure, not to monitoring.

## Trade-offs and consequences
- Personal data and tokens are scrubbed before events are sent.
- Sentry is configured through environment variables, and can be disabled in development.
