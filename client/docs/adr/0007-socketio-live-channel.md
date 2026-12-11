# ADR-0007: Socket.IO for chat, notifications and live updates

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decision ids:** A7

## Context
Outside the canvas, the app needs project chat, notifications and live data updates (R4, R17). The backend is NestJS (T2). Real-time is self-hosted (T3).

## Problem
Which transport carries non-canvas real-time traffic?

## Alternatives considered
| Option | Pros | Cons |
|---|---|---|
| **Socket.IO** | First-class NestJS gateways; rooms; auto-reconnect; acknowledgements | Heavier protocol than raw WS |
| Native WebSockets | Light, standard | Rooms, reconnection and heartbeats must be built by hand |
| Server-Sent Events | Simple, proxy-friendly | One-way only |

## Decision
**Socket.IO**, with one connection per session and project rooms. Features subscribe to typed events and update the TanStack Query cache.

## Reasoning
It provides the most real-time plumbing out of the box, with excellent NestJS support.

## Trade-offs and consequences
- There are two real-time connections (Socket.IO and Yjs), each with a single job.
- Event payloads are validated with Zod at the boundary.
- Missed events are covered by invalidating the active project's queries after a reconnect.
